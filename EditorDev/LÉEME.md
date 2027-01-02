# Crear librito — el editor

Un taller visual para armar libritos interactivos (o editar el de siempre)
sin tocar código. Se abre desde el librito: **índice → «Crear librito»**,
o directo en `EditorDev/index.html`. Funciona como una app en Android, iPhone,
tableta (vertical u horizontal) y computadora.

Todo vive aquí dentro. El libro no carga nada del editor hasta que se entra,
y el editor no toca ni un archivo del libro: lee sus listas y sus páginas,
pero lo que hagas se guarda aparte.

---

## Qué se puede hacer

| | |
| --- | --- |
| **Páginas** | nuevas en blanco, desde plantilla o desde tus páginas HTML; duplicar, borrar, reordenar arrastrando su asa, renombrar, dejar en blanco (una o todas), **dejar sólo una en blanco**, poner de portada |
| **Añadir** | textos (título, subtítulo, párrafo, a mano, frase, etiqueta), fotos, marco vacío, **álbum**, **carrusel**, 12 formas, 27 dibujos y adornos, **dibujo a mano**, botón, vídeo, HTML propio, página original |
| **Editar en la hoja** | arrastrar, cambiar tamaño (esquinas y lados, manijas grandes), girar (se pega a 0/45/90°), **dos dedos sobre lo elegido = tamaño y giro**, duplicar, borrar, bloquear, ocultar, alinear, repartir, traer adelante/atrás, varios a la vez (Mayús o marco), doble toque: escribir el texto directo / recortar la foto / abrir el HTML; **mantener presionado = su menú** |
| **Permisos** | por elemento: permitir mover, cambiar el tamaño, girar, elegirlo tocándolo, salir un poco de la hoja, tocarlo en el librito; proporción según el tipo / mantener / libre |
| **Límites** | nada se pierde fuera de la hoja: al arrastrar siempre queda un pedazo dentro (o nada fuera, si así lo pides); el borde se ilumina al tocarlo; «Traer dentro de la hoja» y un aviso si algo quedó fuera |
| **Texto** | contenido, letra (16, se piden sólo las usadas), tamaño, color, grosor, cursiva, subrayado, mayúsculas, alineación, vertical, interletra, interlínea, sombra, opacidad, giro, posición, animación |
| **Fotos** | subir (se optimizan solas: 2048 px y WebP), cambiar, **recortar/encuadrar**, acercar, forma (círculo, corazón, estrella, arco…), marco polaroid o cinta, bordes, esquinas, sombra, filtros (brillo, contraste, color, b/n, sepia, desenfoque), opacidad |
| **Álbum** | cuadrícula, mosaico, tira que se desliza, polaroids sueltas o pila; columnas, espacio, esquinas, marco, proporción, ampliar al tocar, **cómo aparecen** las fotos (en cascada) |
| **Carrusel** | deslizar, fundido o cartas 3D; horizontal o vertical; solo, cada cuánto, velocidad, bucle, puntitos, flechas, espacio, esquinas |
| **Animaciones** | por elemento: **entrada** (13), **bucle** (13), **salida** (7) y **animación propia** con fotogramas (x, y, escala, giro, opacidad, desenfoque); duración, retraso, ritmo, dirección, distancia, repeticiones, ida y vuelta |
| **Línea de tiempo** | como un editor de vídeo (ver abajo): cuándo aparece y cuándo se va cada cosa, sus animaciones, sonidos, música y duración de la página; reproducir, pausar, avanzar, retroceder |
| **Transiciones** | 11: fundido, disolver, deslizar, desplazamiento, zoom, voltear, pasar la hoja, desenfoque, círculo, cortina y **personalizada**; la del librito y la de cada página; duración, dirección, ritmo |
| **Música** | la del librito y la de cada página (o silencio), volumen, bucle; tus canciones o las que ya están en el librito; se funden al cambiar |
| **HTML** | **una página HTML completa en un solo bloque** (`<!DOCTYPE html>`, `<head>`, `<style>`, `<script>`, `<body>`…) o un trozo; pegar, abrir un .html o escribir, con vista previa que funciona; **aislada** en su propio marco (no puede tocar el editor, la navegación, las otras páginas ni los estilos) |
| **3D (WebGL2)** | figuras (corazón, esfera, dona, nudo, estrella…) o tus modelos **.glb / .gltf / .obj** con sus colores, texturas y animaciones; material, luz, fondo, giro solo y cámara que se gira con el dedo |
| **Mis páginas** | tus `paginas-html/` como **plantilla editable** o **tal cual** (ver abajo) |
| **Herramientas** | nombre, tamaño de hoja (**Automática**, 5 fijos o a medida, con «acomodar lo que hay»), «Ver como», portada, flechas, deslizar, progreso, índice, «toca para abrir», al terminar, pasar solas |
| **Editor** | cuadrícula, imán, reglas, **guías** (se arrastran desde las reglas), márgenes seguros, zoom (ajustar, 50–200 %, rueda, pellizco) |
| **Guardar** | **autoguardado** (espera 0,8 s sin tocar, como mucho 5 s; sólo lo que cambió), deshacer/rehacer (150 pasos, sólo lo que cambió), borradores: abrir, nuevo, duplicar, borrar |
| **Exportar** | **.zip** con todo lo necesario y SÓLO lo usado; se vuelve a abrir en el editor |

## La barra lateral

A la izquierda, las categorías con su icono y su nombre, ordenadas para
construir en cuatro grupos: **Crear** (Bloques, Elementos, Texto, Imágenes,
Vídeo, Recursos) · **Adornar** (GIFs, Stickers, Efectos, Animar, Transiciones)
· **Tocar y oír** (Interactivo, Audio) · **Avanzado** (HTML, 3D, Tema,
Herramientas). Páginas está arriba (el botón «1/3»). En la computadora van fijas (el panel
se pliega con el botón de arriba o tocando la categoría abierta). En el
teléfono y la tableta es un **cajón**: se abre deslizando el dedo desde el
borde izquierdo, con la pestañita o con el botón de arriba, y se cierra
deslizándolo hacia la izquierda o tocando fuera. Mientras se arrastra, **sigue
al dedo**. Los iconos son del editor (SVG), no emojis: se ven igual en
Android y en iPhone.

## Hoja automática

En Herramientas → Tamaño → **Automática**, la hoja se adapta a cada pantalla
(teléfonos chicos y grandes, tabletas, vertical u horizontal) sin escalar todo
a lo bruto ni cortar nada: su tamaño guardado es la **zona segura** (en el
teléfono sale de su pantalla; en la computadora se queda la forma que ya
tenía) y en cada pantalla la hoja crece por un lado. Cada elemento tiene un
**ancla** (izquierda/centro/derecha/estirar y arriba/en medio/abajo/estirar;
«Sola» la deduce por dónde está): lo de arriba se queda arriba, lo de abajo
abajo, lo centrado centrado y los fondos se estiran. Con **Ver como**
(arriba) se prueba en otras pantallas sin salir del editor. El librito
exportado hace lo mismo y se recoloca al girar el teléfono.

## Línea de tiempo

Abajo del lienzo (Animar → Línea de tiempo, o «Tiempo» en la barra). Como en
un editor de vídeo:

- **Regla y cabezal**: tocar o arrastrar = ir a ese instante; la hoja se queda
  mostrando ese momento de verdad (las mismas animaciones que el librito).
- **Reproducir / pausar / atrás y adelante medio segundo / al principio y al
  final**; con ♪ también suena la música de la página.
- **Página**: su transición al llegar y cuándo pasa sola (arrastra su marca).
- **Música**: la canción de esa página (o la del librito).
- **Una pista por elemento** (la de arriba es la que se ve delante; su asa
  cambia la capa): el **clip** dice cuándo está en la página — arrastrarlo
  lo mueve en el tiempo, sus bordes cambian **cuándo aparece** y **cuándo se
  va** —; dentro, la entrada (arrastrar = retraso, borde = duración), la
  animación propia, el bucle y la salida (que termina justo al irse); marcas
  de sonido, de «al tocarlo» y de «empieza escondido».
- Mantener presionado un clip: «que aparezca/se vaya aquí», «que se quede
  hasta el final», sus animaciones, probar sólo ése. Dos dedos o Ctrl+rueda
  acercan; el borde de arriba cambia el alto.

## Sonido mientras editas: MusicaDev.mp3

Mientras editas suena **MusicaDev.mp3** (la música de trabajo del editor), no
la del librito: las canciones que le pongas al proyecto se guardan y sólo
suenan cuando las pides (▶ en la biblioteca, la vista previa o la línea de
tiempo). Déjala en **`EditorDev/MusicaDev.mp3`** (o en `musica assets/` o en
la raíz). Cuando suena otra cosa (un efecto, una canción que escuchas, un
componente), baja sola con un fundido corto y vuelve poco a poco al
terminar. Se enciende, se apaga y se ajusta en **Audio → Música del
editor**. En la vista previa se calla (ahí suena la del librito, que también
baja un momento con los sonidos de los elementos). Todo el volumen va por Web
Audio porque en iPhone es la única forma de controlarlo.

## Como una app

Mantener presionado no selecciona texto ni abre «copiar/pegar» (salvo en los
campos de texto, donde todo funciona normal); no se arrastran imágenes de la
página; el pellizco no agranda la interfaz entera ni la página rebota o se
recarga al tirar hacia abajo. El lienzo usa Pointer Events (ratón, dedo y
lápiz igual): un dedo mueve, dos dedos acercan (o cambian el tamaño y el
giro de lo elegido); si el segundo dedo llega mientras el primero movía
algo, ese movimiento se deshace. Los movimientos se pintan una vez por
cuadro y un arrastre entero es un solo paso de deshacer.

## Componentes de `assets/` (HTML de verdad)

Todo lo que dejes en **`assets/<categoría>/<componente>/index.html`** (con su
CSS, JS, imágenes, sonidos y fuentes al lado) aparece solo en
**Piezas**, agrupado por categoría y con su miniatura en vivo. Las
imágenes sueltas de `assets/` salen en **Elementos → Dibujos y adornos** y los
sonidos en **Audio**. La guía para crearlos está en `assets/LÉEME.md`.

- **El componente no se toca nunca.** Se muestra en su propio marco con sus
  rutas, estilos, scripts, eventos y zona táctil tal cual. Cada copia en una
  página guarda sólo dónde va, su tamaño, giro, capa, animación, sonidos,
  efectos y sus **parámetros** (los que declare su `asset.json`: texto,
  color, foto, canción…).
- **Zona táctil detectada.** Al ponerlo, el editor lo mira por dentro (sin
  cambiar nada) y separa lo que se toca (botones, enlaces, `cursor: pointer`…),
  lo que se ve y el **fondo decorativo**. En la hoja, el componente se elige
  por su zona real: si su botón es pequeño y su fondo grande, tocar fuera del
  botón elige lo de abajo. Las zonas se dibujan al elegirlo («toca»). Se
  puede cambiar a «por todo el cuadro» o volver a detectar.
- **Eliminar fondo** es una acción tuya y sólo tuya (barra contextual o
  inspector): afecta sólo a esa copia y se deshace. Detectar no quita nada.
- **Dejar pasar los toques** (opcional): en el librito, lo transparente
  alrededor del componente deja tocar lo de abajo.
- **▶ Probar aquí**: lo tocas de verdad sin salir del editor.
- Los componentes pueden pedirle cosas al librito (pasar de página, pausar
  la música, sonar algo) con `LibritoComponente.enviar(…)`.
- Al exportar va su carpeta entera (y lo que pida de fuera); si le quitaste
  el fondo, una copia aparte con eso, sin tocar la original.

## Música y sonidos

- **`musica assets/`**: deja ahí tus canciones y salen en **Audio**, con
  «De fondo» (todo el librito) o «Aquí» (sólo esta página).
- **Sonidos** para cualquier elemento: al tocarlo y al aparecer (inspector →
  Sonidos), y al pasar de página (Transiciones → «Sonido al pasar», o el
  de llegar a una página concreta).
- **Acciones al tocar** (cualquier elemento): pasar/ir a página, **mostrar,
  esconder o animar otro elemento** (con «Empieza escondido» se hacen
  sorpresas que aparecen al tocar algo), hacer sonar algo, abrir un enlace o
  pausar la música.

## La barra contextual (como en Canva)

Arriba del lienzo (abajo en el teléfono) cambia según lo elegido: letra,
tamaño (−/+), color, negrita, cursiva, subrayado, alineación y espaciado
para textos; cambiar, recortar, marco y forma para fotos; color y borde
para formas; personalizar, probar y eliminar fondo para componentes;
agrupar y alinear para varios. Y para todo: animar, transparencia,
posición (capas y alinear) y «⋯» (duplicar, copiar, pegar, efectos,
sonidos, al tocarlo, empieza escondido, bloquear, borrar).

También: **efectos** para cualquier elemento (sombra, resplandor,
desenfoque, brillo, contraste, color, b/n, sepia, tono), **grupos** (se
eligen y escalan juntos; doble toque para editar uno), **tarjetas** hechas
(nota adhesiva, tarjeta, boleto, polaroid con frase, sobre), **marcos**
(polaroid, cinta, washi, vintage, sello, doble) y animaciones nuevas
(sello, pegarse, elástico, círculo, rebotar, aletear, arcoíris, resplandor).

## Tus páginas HTML como plantilla

En **Páginas → Mis páginas** (o Interactivo → «Página original»):

- **Usar tal cual** — la página entra como capa «Página original»: se ve y
  funciona igual que en el librito, con todo su JavaScript. Puedes poner
  cosas encima.
- **Editar como plantilla** — se abre escondida a tamaño de hoja, se deja
  que se arme y se sacan a capas editables sus **textos** (con su letra,
  tamaño, color, degradado…), **fotos**, **dibujos SVG**, **cajas** con
  fondo, borde y sombra, y sus **animaciones** (se pueden cambiar de
  duración, retraso, repeticiones y sentido). Dos maneras:
  - **Conservar lo interactivo** (recomendado): la original sigue debajo
    funcionando (lienzos, juegos, botones) y sólo se esconde en ella lo que
    se sacó a capas. Si borras una capa, vuelve a verse la original.
  - **Sólo lo que se ve**: todo pasa a capas (los dibujos de `<canvas>` se
    vuelven fotos) y se quita la original.
- **Importar mi librito** — un proyecto nuevo con todo el librito de
  siempre: las páginas HTML tal cual (con «Hacer editable») y las de
  mecánica propia del libro (sobre, rascar, candado…) como cartas editables
  con su texto y sus fotos. No descarga nada al importar. Las escenas
  pesadas (la ciudad 3D…) sólo entran si lo pides.

El editor **nunca añade fotos ni canciones por su cuenta**: hay siempre un
«＋ Añadir foto», «＋ Añadir canción»… y eliges tú.

## El .zip

```
MiLibrito.zip
├── index.html               ábrelo y ya (también como archivo, sin servidor)
├── pages/pagina-01.js …     una por página; se cargan cuando hacen falta
│   └── originales/          tus páginas usadas tal cual y lo que piden
├── assets/images/ audio/ video/ drawings/ other/
├── styles/librito.css
├── scripts/librito.js       el reproductor (el mismo que pinta el lienzo)
├── scripts/datos.js
├── EditorData/              editor.json y LÉEME.txt
└── project.json             el proyecto, para volver a abrirlo
```

Para publicarlo: sube el contenido del .zip a GitHub Pages (o cualquier
sitio de archivos). Para seguir editándolo: **Ajustes → Abrir archivo**.

## Rendimiento

- Sólo existe en el DOM la página que se ve; las demás no gastan nada.
- El editor carga el exportador, el lector de .zip y las listas del libro
  sólo cuando se usan. Sin librerías (salvo three.js para el 3D, a pedido).
- Animaciones con la API del navegador (`transform` y `opacity`); la línea de
  tiempo las pausa y las lleva a cualquier instante.
- Las miniaturas se pintan cuando aparecen y se repintan un rato después de
  tocar la página, nunca a cada tecla. El panel no se rehace al arrastrar:
  sólo cambian los números.
- Las fotos se reducen al subirlas. En el librito exportado se adelanta la
  siguiente página (datos y fotos) mientras ella lee.
- La capa del editor (cajas, manijas, líneas del imán) recicla sus nodos: a
  cada cuadro sólo se mueven. Varios cambios a un elemento avisan una sola
  vez; un arrastre se guarda como un solo paso.
- El motor 3D (three.js, ya en `vendor/three`) se carga sólo si una página
  tiene una escena 3D; cada escena dibuja sólo cuando se ve y suelta la
  memoria de la tarjeta gráfica al quitarla. El .zip lo incluye sólo si hace
  falta.

## Teléfono, tableta y computadora

En el teléfono (y la tableta en vertical, y el teléfono acostado): el lienzo
ocupa la pantalla, la barra de herramientas de lo elegido va abajo, las
categorías en el cajón de la izquierda y el inspector sube como hoja.
Manijas grandes (con zona de toque de 44 px o más, que no se salen de la
pantalla), dos dedos para acercar o para cambiar tamaño y giro, mantener
presionado para el menú, doble toque en vacío para acercar.

En la computadora, además, atajos:

| | |
| --- | --- |
| Ctrl+Z / Ctrl+Mayús+Z | deshacer / rehacer |
| Ctrl+D · Ctrl+C/X/V | duplicar · copiar/cortar/pegar |
| Supr · Esc | borrar · soltar |
| Flechas (Mayús) | mover 1 px (10 px) |
| Enter | escribir en el texto elegido |
| Ctrl+A · G | elegir todo · cuadrícula |
| Ctrl + / − / 0 | zoom · ajustar |
| Espacio + arrastrar | mover la vista |
| RePág / AvPág | página anterior / siguiente |

## HTML libre, Probar y lo nuevo

| | |
| --- | --- |
| **Página HTML libre** | HTML → «Nueva página HTML»: página en blanco con un bloque a hoja completa. Pegas tu `index.html` entero (sin separar HTML, CSS ni JS) → **Guardar** → **Probar**. Guardar guarda exactamente lo escrito; se vuelve a editar con dos toques. Fotos o audios que use: «Archivos» y se enlazan solos por su nombre |
| **Probar página** | botón «Probar» (arriba) o el aviso tras guardar: los menús se van suaves hacia su borde y la página llena la pantalla, sola. Al salir vuelven poco a poco (aparecen, se acomodan, quedan firmes), más lento cuanto más duró la prueba |
| **Salir** | la flecha siempre avisa que podría perderse el progreso (y dice si ahora mismo hay algo sin guardar): «Guardar y salir · Salir · Quedarme un rato más» |
| **Hojas con asa** | todos los paneles que suben (secciones, inspector, menús, línea de tiempo) tienen un asa de color: siguen al dedo, rebotan con física, se quedan en sus paradas y se cierran al bajarlas |
| **Nada se mueve solo** | con el dedo, deslizar sobre algo NO elegido sólo desplaza la vista; tocar = elegir; ya elegido, arrastrar = mover. En la línea de tiempo igual, o mantener presionado un clip para agarrarlo |
| **Mantener presionado** | abre sus ajustes de luz: luz, exposición, brillo, contraste, saturación, temperatura, desenfoque, opacidad (dos toques en una etiqueta la regresa a cero) |
| **Animar** | compacto: entrada / bucle / salida; integradas, **Mías** (CSS `@keyframes`, JSON o JS) y **de la carpeta** `assets/animaciones/`. Tocar = verla, «Usar» / «Atrás» |
| **Efectos y transiciones** | cada uno con miniatura → «Previsualización» con intensidad, «Atrás · Usar». Propios en `assets/efectos/` y `assets/transiciones/` |
| **Fondo con HTML** | Diseño → «Fondo animado»: partículas, degradados, canvas… detrás de todo, sin estorbar al editar. Propios en `assets/fondos/<nombre>/index.html` |
| **Pistas de audio** | Audio → «Añadir audio a esta página»: con su onda, escuchar, volumen, bucle; en la línea de tiempo se arrastra y se recorta |
| **GIFs y Stickers** | GIPHY (Powered by GIPHY): buscar, cargar más, previsualizar, Usar. A un GIF se le puede **quitar el fondo sin perder la animación** (método local cambiable por un servicio externo: `editordev:quitar-fondo-url`) |
| **Sonidos del editor** | `assets/sonidos-editor/<momento>/*.wav`: al azar sin repetir, con fundidos; encender, volumen y cuántos a la vez en Herramientas |
| **La abejita** | toca el foquito (esquina de abajo; brilla cuando hay un consejo nuevo): llega volando una abejita que te cuenta el consejo de ese momento con un «bzz-pip» y, si habla de un botón, vuela hasta él. Flota sin tapar la hoja; vuelve a tocar el foquito y se va volando |
| **Piezas de un solo .html** | deja `algo.html` (HTML, CSS y JS juntos) en cualquier carpeta de `assets/` (`efectos-animados/`, `botones/`, `marcos/`, `tarjetas/`, `dibujos/`…) y sale en **Piezas** con su nombre (el de su `<title>`) |
| **Letras** | 40 letras por grupos (a mano, elegantes, modernas, divertidas, de máquina), cada una escrita con su letra y con buscador; se cargan al elegirlas y el texto se mide cuando ya llegaron |
| **Vídeo** | reproducción automática o manual (se toca para verlo), marcos (polaroid, redondeado, cine, neón, con cinta, tele antigua), resplandor con sus propios colores, efectos y ajustes de luz |
| **Pasar página** | flechas de `assets/deslizar/<estilo>/izquierda|derecha` (Herramientas → «Botones para pasar página»), deslizar con el dedo en el librito y, en el editor, deslizar rápido de lado sobre la hoja entera |
| **Música del editor** | todo lo que haya en la carpeta `DevMusic/` (varias = una tras otra) |

### La clave de GIPHY (que no quede en el código)

La clave **no** está en ningún archivo del repositorio. Tres formas, de la más
segura a la más simple:

1. **Proxy propio** (Cloudflare Worker): `herramientas/giphy-proxy/worker.js`;
   la clave va como secreto `GIPHY_KEY`. En el editor: GIFs → Conectar → «Uso
   un proxy» y pega su dirección.
2. **Servidor local**: `GIPHY_KEY=… node herramientas/servir.mjs` (o la clave
   en `.giphy-clave`, ignorado por git) y abre `http://localhost:8080/EditorDev/`.
   El editor lo detecta solo.
3. **Sólo en este aparato**: GIFs → Conectar → pega la clave. Se guarda en el
   navegador, nunca en el librito ni en el .zip.

## Fase 4: configuración, música, abejita y biblioteca

| | |
| --- | --- |
| **Música** | `DevMusic/MusicaDev.mp3` (también vale en `EditorDev/`). Intenta sonar al entrar y, si el navegador no deja, empieza con el primer toque. Un solo reproductor para todo el editor: no se reinicia al cambiar de sección. La notita de arriba la enciende/apaga con fundido; mantenerla presionada abre el volumen. Lo de `DevMusic/` suena después |
| **Barra de arriba** | ⚙ Configuración · nombre · deshacer/rehacer · **1/3 (Páginas)** · música · Probar · y «⋯ Más» en el teléfono (librito, ver como, guardar, exportar, herramientas). Páginas ya no está en la barra lateral |
| **⚙ Configuración** | modos Rendimiento / Equilibrado / Calidad; refresco 30–144 Hz **sólo hasta lo que da tu pantalla** (se mide con requestAnimationFrame); calidad; partículas; efectos en la hoja; FPS; diagnóstico; movimiento e intensidad; música, efectos y voz de la abejita; vibración; ayudas, etiquetas y consejos; tema, tamaño y transparencias; restaurar y limpiar datos temporales. Se guarda en el aparato |
| **Abejita** | mascota con caras (feliz, guiño, enamorada, sorpresa…), alas, rebotes, vueltas y brillitos; se mueve sola mientras está y nunca bloquea botones. Reacciona al insertar, guardar, borrar y exportar. Su voz son blips hechos con Web Audio (sin archivos) |
| **dialogos.txt** | en la carpeta principal. Una frase por línea, `#` = comentario, una línea con `-` = evento especial: «hackeo» con glitch, terminal, «OH... ESTOY SIENDO HACKEADO...» y luego el mensaje. Todo es sólo texto: nunca se ejecuta nada |
| **Recursos** | biblioteca por categorías (botones, marcos, tarjetas, hojas, dibujos, efectos, reproductores, retratos, GIFs, stickers, decoraciones, otros) con vista previa real aislada (sandbox), descripción e «Insertar». Sólo se animan las que se ven |
| **GIPHY** | ya viene conectado (`integraciones/giphy-config.js`); un proxy o el servidor local siguen teniendo prioridad si los configuras |

Código: `config/` (preferencias, cuadros/Hz), `mascota/` (abeja, dialogos, glitch), `components/configuracion.js`, `components/secciones/biblioteca.js`.

## Fase 5: herramientas, dibujo y RetroMyLove

| | |
| --- | --- |
| **Herramientas del lienzo** | a la derecha de la hoja, siempre visibles: **Seleccionar · Dibujar · Borrador** (la activa se marca y cambia el cursor) y **Pegar · Deshacer · Rehacer**. Esc vuelve a Seleccionar |
| **Dibujo** | los trazos del lápiz son dibujo, no objetos: no se eligen al tocarlos ni tapan lo de debajo. Colores, grosor (se recuerdan), «Elegir el dibujo» para moverlo o recolorearlo, y todo con deshacer |
| **Borrador** | borra partes de los trazos de verdad (los corta en pedazos), sólo trazos (nunca fotos ni textos), con tamaño de goma y «Borrar todo el dibujo»; cada pasada es un paso de deshacer |
| **Barrita del objeto** | (también en el teléfono) Copiar · Cortar · Duplicar · Más (capas, alinear, animar, luz, bloquear) · **Eliminar** en rojo (con el número si hay varios). Las cosas chiquitas se eligen aunque el dedo caiga un poquito al lado |
| **GIF e imágenes animadas** | los efectos se aplican al GIF sin reiniciarlo, en la hoja, al probar y en el librito. Los WebP/PNG animados que subes ya no se vuelven fotos quietas. Si los efectos están ocultos en la hoja (⚙ Rendimiento), un aviso lo dice con «mostrar» |
| **RetroMyLove** | ⚙ → Estilo del editor. Computadora retro de los 90 + papel viejo + rosa pastel: ventanas con rayitas y corazón de píxeles, botones biselados que se hunden, letras de píxel (VT323/Silkscreen) para menús y legible (Nunito) para textos, trama (dither), semitono (halftone), selección con «hormigas», apariciones a píxeles y **grano vivo** (una sola textura que se desplaza con transform; se apaga en ⚙). Parpadeo analógico opcional. El librito y la prueba nunca llevan grano |

Código nuevo: `canvas/herramientas.js` (dock y opciones), `config/estilo.js` (estilos y textura del grano), `styles/retromylove.css` (todo el estilo, por tokens).

## Fase 6: tocar, zonas, bloques, vídeo y Baddie

Tres niveles: **acciones rápidas** (herramientas junto a la hoja y la barrita
del objeto: copiar, pegar, duplicar, capas, bloquear, eliminar con
«Deshacer»), **herramientas de edición** (el riel en grupos) y **opciones
avanzadas** (grupo «Avanzado» y secciones cerradas del inspector).

| | |
| --- | --- |
| **Dibujo y toques** | el lápiz y la goma se quedan puestos hasta cambiar de herramienta; un toque dibuja un punto; «Detrás de todo» dibuja debajo. Los toques que se quedaban «trabados» (dedo que se levanta sobre un marco HTML, app en segundo plano) se limpian solos |
| **Capas** | orden correcto con varios elegidos; en Capas, barra Al frente · Adelante · Atrás · Al fondo y flechitas ▲▼ en cada fila; todo se ve al instante en la hoja |
| **Paneles translúcidos** | mientras arrastras un deslizador, el panel se vuelve casi transparente (sólo queda esa fila) para ver el cambio en la hoja |
| **Recursos** | el cajón ya no se cierra al deslizar las categorías ni al insertar; arriba eliges el **fondo de las vistas previas** (oscuro, cuadritos o claro) |
| **Elementos propios** | `assets/elementos/`: un `.html` todo-en-uno (sin CSS aparte) aparece solo, con el **nombre del archivo** (`rayos.html` → «Rayos»). Vienen nueve: rayos, aurora, lluvia de pétalos, corazón neón, contador de días, hilo rojo, vinilo, luciérnagas y mensajito |
| **Efectos al tocar** | en el inspector: lo que sale del dedo (ondas, corazones, destellos, estrellitas, confeti, burbujas, «te amo») y lo que hace el elemento (latido, rebote, saltito, sacudida, giro, crecer, brillo, color, opacidad), con color y cantidad. Cada ficha se prueba al instante. También «Al tocar la página» |
| **Zonas táctiles** | «Efectos al tocar → Crear zonas»: 1 dibuja rectángulos sobre el elemento (ideal para HTML), 2 toca uno y elige su efecto, sonido y acción (mostrar, esconder, animar, ir a una página, enlace, música, vibrar), 3 «Probar» esconde las marcas para tocar como ella. Se mueven, se agrandan, se duplican y se borran; viven dentro del elemento, así que siguen alineadas aunque lo muevas, lo gires o le cambies el tamaño. En el librito son invisibles |
| **Bloques** | secciones listas: portada, carta, galería, recuerdo, frase, razones, vídeo con título, contador de días, anterior/siguiente y pie. Se ponen agrupadas, con tus letras y colores, en el hueco libre más cercano |
| **Vídeo** | barra de controles propia (reproducir, adelantar, tiempo, sonido, pantalla completa) que se esconde sola; **resplandor épico** con los colores del vídeo; estilos (sueño, cine, VHS, recuerdo, noche, vivo). Si el teléfono no deja sonido, empieza en silencio con «Toca para el sonido». Los vídeos nuevos empiezan solos y en bucle |
| **Música al previsualizar** | la canción que escuchas en Audio da vueltas sola y se pausa al cambiar de pestaña, cerrar el panel o salir de la app |
| **Probar** | los menús se vuelven translúcidos antes de irse y la página crece desde la hoja |
| **Miniaturas** | en Páginas, lo que no se puede pintar chiquito (vídeo, HTML, 3D, piezas) es una tarjetita oscura con icono y nombre |
| **Hacer editable** | el HTML original nunca se borra: con «Sólo lo que se ve» queda escondido en Capas |
| **Estilo Baddie** | ⚙ → Estilo: negro brillante, rosa fuerte, cromo y brillitos; vidrio oscuro, botones de gloss, títulos en cursiva. La abejita se pone **pestañas, labial rojo y chapitas** |
| **Abejita** | más detallada (alas tornasol, brillo, patitas, ojitos que miran) y con consejos para todo lo nuevo |
| **Formas** | pasaron al final de Elementos, en «Formas básicas» (cerrada) |

Código nuevo: `runtime/rt-toques.js` (efectos y zonas en el librito), `components/toques.js` (inspector y editor de zonas), `components/secciones/bloques.js`, `styles/baddie.css`, `assets/elementos/`.

## Fase 7: barra útil, estilos con carpeta y música, Baddie leopardo y recorrido

| | |
| --- | --- |
| **Barra derecha** | ahora con lo que más se usa al armar: **Deshacer · Rehacer │ Pegar · Duplicar · Capas │ Imán · Ver toda la hoja**. El dibujo a mano sigue en Elementos → «Dibujar a mano»; mientras dibujas sale la tirita con **Lápiz / Goma**, colores, grosor y «Listo» |
| **Barra de abajo** | se probó tocando cada botón de cada tipo (página, texto, forma, foto, botón, vídeo, HTML): todos responden |
| **Cada estilo en su carpeta** | `estilos/<estilo>/` con su `estilo.css`, sus imágenes, `fuentes/`, `musica/` y `musica.txt`. Cuaderno, RetroMyLove y Baddie |
| **Música por estilo** | suena lo de `estilos/<estilo>/musica/` y lo que diga su `musica.txt` (canciones que ya están en el repositorio: Cuaderno → DevMusic, RetroMyLove → musica arena, Baddie → la radio). Al cambiar de estilo, la música cambia con un fundido |
| **Baddie girl leopard** | rehecho a partir de la foto: estampado de leopardo (beige, negro y café), besos de labial rojo, barra y riel negros, botones crema con filo negro y principal rojo labial, títulos con letra estilo Barbie (**Pacifico**; si dejas la fuente de Barbie en `estilos/baddie/fuentes/`, se usa ésa). Sin animaciones infinitas ni desenfoques: ya no parpadea. La abejita: pestañas, labial rojo, chapitas y moñito de leopardo |
| **Recursos sin fondo** | los marcos HTML siempre se pintan transparentes, también con estilos oscuros |
| **Recorrido con la abejita** | la primera vez lo ofrece; después, en su globito («Enséñame todo») o en ⋯. Vuela a cada parte, la ilumina y la explica, con Atrás / Siguiente / Salir; el globito nunca tapa lo que explica |
| **Estabilidad** | si algo falla, el editor suelta los toques trabados, quita velos, guarda y avisa en vez de congelarse |

## Fase 8: menús que no tapan, efectos al tocar, HTML que aparecen solos y temas por hoja

| | |
| --- | --- |
| **Menús y hojas** | nada queda fuera de la pantalla: las hojas a media altura dejan desplazar hasta lo último. En el teléfono, los menús salen en dos columnas (la mitad de alto). Si un menú, una ventanita o una vista previa tapa lo elegido, la hoja se corre sola para dejarlo a la vista |
| **Efectos al tocar** | sección nueva **«Al tocar»** (en la barra de abajo, en el riel y en el inspector) con categorías: Combinados, Partículas, Ondas y texto, Movimiento, Luz y color. Al tocar una ficha, el efecto **se ve en el propio elemento** y se repite solo; ahí mismo se cambia lo que sale del dedo, lo que hace el elemento, el color y la cantidad. Nada se guarda hasta **«Usar»**; «Atrás» lo deja como estaba. Nuevos: Besitos, Pétalos y Flotar, y combinados listos (Amor, Te amo, Magia, Fiesta, Romántico…) |
| **Vista previa sin tapar** | en el teléfono se apartan los paneles de atrás y la hoja se corre; en la computadora la vista previa se acomoda sobre el panel de donde salió (también la de Efectos) |
| **HTML que aparecen solos** | ver `assets/LÉEME.md`: cada carpeta es una categoría; un `.html` todo-en-uno, una carpeta con su `index.html` o varias páginas sueltas en una subcarpeta aparecen solos, con buen nombre (si el título dice «Document», se usa el nombre del archivo), su vista previa y **los más nuevos primero** (con la marquita «Nuevo»). Los que no dicen su tamaño se miden solos al insertarlos (ya no salen cortados). Las vistas previas vivas se cargan de una en una y sólo mientras se ven |
| **Temas por hoja** | **mantén presionada la hoja** (o botón derecho) → «Tema de esta hoja…»: 12 temas (Cuaderno, Carta antigua, Rosa acuarela, Noche de estrellas, Baddie leopardo, Picnic, Corazoncitos, Kraft, Pizarrón, Tablero de corcho, Apuntes, Minimal) que cambian el papel, los colores y las letras **sólo de esa página**. Tocar uno lo muestra en la hoja; «Usar» lo guarda con un solo deshacer. Las fotos de fondo y lo bloqueado no se tocan |
| **Estilos de hoja** | en el inspector de la página: Liso, Rayada, Cuadriculada, Puntitos, Acuarela, Pergamino, Kraft, Picnic, Corazoncitos, Noche estrellada, Pizarrón, Corcho y Leopardo. CSS puro (`templates/papeles.js`): se adaptan a cualquier tamaño de hoja y se ven igual en el librito |
| **Transiciones** | ordenadas en Suaves, Deslizar, Como un libro, Con forma y A tu medida; cada miniatura **se mueve sola** y muestra de qué hoja (la de rayitas) a cuál (la del corazón) pasa |
| **Portadas nuevas** | con foto, de noche, baddie, sobre y minimal. La galería de plantillas está por grupos (Para empezar, Portadas, Fotos, Cartas y frases, Música y más). Todas las plantillas se revisaron en teléfono, tableta, cuadrado y horizontal: ya no se enciman |
| **Arreglos** | al deshacer un cambio de toda la página ya no queda todo elegido (el siguiente deslizamiento arrastraba todo); el inspector de la página se actualiza cuando cambia el fondo entero |

Código nuevo: `components/temas-hoja.js`, `templates/papeles.js`; la sección «Al tocar» vive en `components/toques.js`.

## Fase 9: recuadro justo, música, selectores, hoja que se acomoda, línea de tiempo y portadas

| | |
| --- | --- |
| **Recuadro justo** | al poner un componente HTML se mira qué se ve de verdad (cuatro miradas seguidas, píxeles pintados de los lienzos incluidos) y el recuadro se ajusta a eso en vez de a todo su marco (la lámpara pasó de 370×601 a 95×349). Lo que se mueve por toda la hoja (lluvias, estrellas fugaces) conserva su marco entero. En el inspector: «Su recuadro: Sólo lo que se ve / Todo el HTML». Al insertar, nada sale gigante: lo grande entra a lo sumo en ~60–70 % del ancho y la mitad del alto, en un hueco libre. Lo ya mirado se recuerda: poner el mismo componente otra vez es al instante |
| **Música** | la música de trabajo del editor sólo suena mientras editas: al reproducir la línea de tiempo, al «Probar aquí» o al probar la página se calla, y suena **tu** canción (o nada si no pusiste ninguna) |
| **Botón de música en la hoja** | cada página nueva trae un botón delgado de reproducir/pausar arriba (o en el rincón que esté libre). Se puede mover, cambiar de estilo, de texto y de colores, y ponerlo en todas las páginas. En el librito sólo se ve si hay canción. Se quita en Audio → «Botón de música en la hoja» |
| **Letras y colores** | selector de letras nuevo: tu propio texto escrito con cada letra, grupos (Recientes, A mano, Elegantes, Modernas, Divertidas…), buscador y una animación al elegir. Selector de color nuevo: cuadro de tono y brillo que se arrastra (un solo deshacer por arrastre), código, cuentagotas, y filas de «En esta página», «Del tema», «Recientes» y paleta |
| **La hoja se acomoda** | en el teléfono y la tableta, al abrir un menú, una hojita o el inspector, la página se encoge y se corre animada (como el vídeo de Instagram al abrir los comentarios) para que lo elegido nunca quede tapado; al cerrar vuelve como estaba. En la computadora, si un menú o una ventanita tapa lo elegido, la hoja se corre a un lado y regresa al cerrarla |
| **Todo a la vista** | las secciones del inspector y de los paneles ya no vienen plegadas como carpetas; arriba hay un índice de chips para saltar a cada una. El menú «Más» de la barra quedó sin repetidos. «Pasar página» tiene su propio sitio en el riel, con el estado de esta página y «Ponerlos aquí» |
| **Pasar página con prioridad** | los botones de pasar y volver (y el de música) van siempre por encima de lo demás y anclados a su borde: no se salen de la pantalla. Al **Probar**, si la página no tiene botones para pasar, la abejita lo avisa y dice dónde se ponen («Ponerlos ahora», «Llévame ahí» o «Ahora no»); si uno se sale de la hoja, ofrece meterlo |
| **Icono de páginas** | el botón de arriba muestra unas hojitas apiladas con «1/3», no sólo el número |
| **Línea de tiempo profesional** | dividir en el cabezal (tijeras o S), marcadores en la regla (M; tocarlo lleva ahí, mantenerlo lo quita) que también sirven de imán, imán apagable, repetir en bucle, zoom con deslizador y «Ver todo» (0), pasos finos de 0,1 s (Mayús: 1 s), marcas finas en la regla al acercar, ojo y candado en cada pista. Atajos (con la línea tocada): Espacio, ←/→, Inicio/Fin, S, M, +/−, 0. En la computadora, si las herramientas no caben bajan a una segunda fila |
| **Portada al empezar** | la tarjeta «Librito nuevo» muestra cada estilo de portada en chiquito y deja **usar tu propia imagen**: se ve puesta en cada estilo antes de crear y va al hueco de foto (o de fondo). Portadas nuevas: **Revista (como la de Marissa)** —cabecera «Nº 01 · edición de amor», su nombre en dorado, foto con cinta, hojas debajo, sticker «edición única» y el sello con su inicial que abre el librito—, **Con tu foto de fondo**, **Lluvia de corazones**, **Tres polaroids** y **Estreno**. Todas animadas, sin tapar el botón de música y revisadas en cinco tamaños de hoja |
| **Arreglos** | los menús del teléfono a veces no se veían (quedaban transparentes); las letras a veces no se podían elegir (los títulos de grupo tapaban los toques); el índice del inspector tapaba el título de la sección al saltar; las páginas importadas del librito ponen su botón de música en un rincón libre |

Código nuevo: `components/selectores.js` (letras y colores), `componentes/analizar.js` (lo que se ve de cada HTML); el acomodo de la hoja vive en `canvas/lienzo.js` y la línea de tiempo en `timeline/linea.js`.

## Fase 10: guardado a prueba de fallos, pantallas de cualquier tamaño y efectos de sonido

| | |
| --- | --- |
| **Se guarda solo** | a los pocos segundos de cada cambio (sólo lo que cambió) y, además, **cada 5 minutos una copia COMPLETA** del librito (páginas, textos, fotos, dibujos, elementos, posiciones, tamaños, colores, efectos, animaciones y ajustes). También se hace una copia al abrir y al salir. Se guardan las 3 últimas, aparte, con su suma de control |
| **Nunca se pisa lo bueno** | cada guardado es una sola transacción (todo o nada) con escritura «estricta» y se comprueba volviéndolo a leer. «Guardado correctamente» sólo aparece después de esa comprobación. Si algo falla, la versión buena anterior se queda, lo nuevo queda pendiente y se reintenta solo (5 s, 10 s, 20 s… hasta cada minuto). Si el librito estuviera dañado, no se escribe |
| **Al salir** | al cerrar, cambiar de app o de pestaña, se intenta guardar normal y, por si el navegador corta antes, se deja al instante un rescate de lo pendiente. Al volver a abrir el editor se abre el último librito tal como quedó: si el rescate es más nuevo se aplica, y si faltara una página se completa con la última copia buena (avisa qué recuperó) |
| **Indicador** | junto al nombre (en el teléfono, sólo el icono; el texto se asoma un momento): «Guardando…», «Guardado correctamente» o «Error al guardar». Tocarlo abre **«Tu trabajo está a salvo»**: último guardado, las copias automáticas (abrir una crea un librito aparte, el original no se toca), espacio usado, si el navegador lo protege, «Hacer una copia ahora» y la **copia de seguridad en archivo**: un .zip con TODO (también lo subido que aún no se usa) que se restaura con «Restaurar desde archivo…» |
| **Compatibilidad** | IndexedDB en Safari (iPhone/iPad), Chrome/Android y escritorio; si Safari pierde la conexión con la pestaña en segundo plano, se reconecta sola. En Safari sin instalar, el navegador puede borrar lo guardado tras 7 días sin abrir el sitio: la ventanita lo explica y recomienda instalarlo o bajar una copia |
| **La hoja se acomoda** | al abrir cualquier panel de abajo (inspector, hojas, ventanitas, diálogos y ahora también la línea de tiempo) la hoja entera sube y se escala en proporción para verse completa; al cerrarlo vuelve suave a como estaba. Si el panel ocupa casi toda la pantalla, la hoja no se encoge hasta volverse un sello |
| **Cualquier pantalla** | el teléfono ya no agranda la página (antes, en 360–390 px la barra de arriba no cabía y la de abajo quedaba detrás de los botones de Android). Arriba, a los lados y abajo se respetan la muesca, la barra de gestos y los botones de navegación. En teléfonos angostos la barra de arriba se compacta (páginas como icono con insignia; el engrane pasa a «Más» sólo si no cabe) y la hoja ajustada no queda debajo de la barra flotante |
| **Sin resaltado azul** | en los 88 HTML del repositorio, en el HTML que se pega y en el librito exportado ya no aparece el resaltado azul al tocar ni al mantener presionado; en los campos de escritura se sigue pudiendo seleccionar |
| **Un solo botón de música** | al probar (y en el librito), si se usa el botón de música de la hoja, el chip viejo «♪» ya no sale |
| **Efectos de sonido** | 18 efectos listos, hechos en el navegador (Toques, Magia y brillo, Amor, Movimiento y Celebración): tocar para oír; «+» para ponerlo en el cabezal de la línea de tiempo o para que suene al tocar o al aparecer lo elegido. Se guardan como audio del librito (10–56 KB) y suenan igual en el librito exportado. Están en la campanita de la línea de tiempo, arriba de todo en Audio y en Sonidos del inspector |
| **Línea de tiempo** | cada pista de audio se puede silenciar sin quitarla; nuevos atajos: ↑/↓ saltar entre cortes, Supr quitar, Ctrl/Cmd+D duplicar y Alt+←/→ correr lo elegido 0,1 s (Mayús: 1 s); duplicar y silenciar también en el menú de la pista |
| **Pulido** | foco visible con teclado, respuesta suave al tocar, desactivados más claros, barras de desplazamiento finas del color del tema y menos movimiento para quien lo pide en su sistema |

Código nuevo: `storage/respaldos.js` (copias completas), `storage/seguro.js` (revisar, rescatar y recuperar), `components/guardado.js` (indicador y ventanita), `audio/efectos.js` (sintetizador de efectos) y `components/efectos-sonido.js` (elegirlos y ponerlos).

## Fase 11: más fluido, animaciones de editor de vídeo, magia y compartir

| | |
| --- | --- |
| **Sin tirones** | medido con la CPU 4× más lenta en un teléfono de 390×844: al elegir se pasó de 4 bloqueos (≈1,2 s en total) a 1 corto; al arrastrar, de 7 bloqueos a ninguno (60 fps estables); editar propiedades, de 33 a 16,7 ms por cuadro. Causas reales que se quitaron: el inspector se reconstruía entero aunque estuviera cerrado; el marco, las manijas, la barrita flotante, el cabezal, las reglas, el panel lateral y las hojas medían la página en medio del pintado (la obligaban a recalcularse varias veces por cuadro); las barritas del botón de música repintaban la página 60 veces por segundo; el giro del guardado y las miniaturas de «Al tocar» se animaban aunque no se vieran |
| **Sin parpadeos** | durante un gesto el marco y las manijas se pintan en el MISMO cuadro que el elemento (antes iban uno detrás y parecían despegarse); marco, manijas y barrita en su propia capa; cambiar de página no deja ningún cuadro vacío; editar no reinicia animaciones (comprobado). Nada de calidad se bajó |
| **Animaciones nuevas** | entradas: en arco, espiral, desde el fondo (3D), caer en 3D, desplegar (3D), rebotes con física (cuántos rebotes), orgánica (llega y se acomoda), cinematográfica y aparición mágica. Salidas: en arco, espiral, hacia el fondo, saltito y se va, polvo mágico y caer en 3D. Bucles: órbita, ocho, deriva orgánica, péndulo, gelatina y latido con luz. Todas con **intensidad**; los bucles, con **velocidad**. Funcionan igual en el librito exportado |
| **Curvas de ritmo a mano** | junto a cada «Ritmo» (entrada, bucle, salida, animación propia y cada fotograma) un botón abre la curva: dos asas que se arrastran (puede pasarse para rebotar o tomar impulso), una bolita que la recorre y las de siempre a un toque |
| **Magia combinable** | chispas, brillitos, estela, resplandor, ondas de energía, corazones, polvo mágico y halo; se ponen varias a la vez, cada una al aparecer, mientras está, al irse o al tocarlo, con color, cantidad y retraso. Su azar es fijo por elemento: la línea de tiempo muestra siempre lo mismo |
| **Reacciones** | al presionarlo en el librito: hundirse, crecer, brillar, gelatina o inclinarse (vuelve con un rebotito al soltar) |
| **Fotogramas por propiedad** | en la línea de tiempo, la flechita de una pista abre sus propiedades (posición con curva del camino, escala, giro, opacidad, desenfoque, color y brillo) con sus rombos ◆. Arrastrarlos los mueve (se pegan al cabezal, marcadores y otros fotogramas); tocarlos abre valores, «ritmo hasta el siguiente» (o una curva a mano), Ir aquí, Duplicar, Copiar y Quitar. **◆+** (o K) pone un fotograma en el cabezal: cambiar un valor deja el rombo de esa propiedad. «Pegar» pone el copiado en el cabezal; ↑/↓ saltan también entre fotogramas; todo se deshace con Deshacer. Las animaciones propias de antes se ven igual |
| **Reutilizar y encadenar** | «Copiar animación» / «Pegar animación» (en uno o en varios, también en otro librito) y **Secuencia**: de arriba abajo, de izquierda a derecha, del centro hacia afuera, por capas o al azar; cada tanto o encadenados con solape |
| **Transiciones de cine** | zoom de cine, profundidad 3D, paralaje, destello de luz y remolino |
| **Efectitos al trabajar** | anillo y destellos al elegir, ondita al soltar (brillo azul si el imán pegó), pop de brillitos al colocar, destellos al duplicar y polvito al borrar. Nunca reciben toques y respetan «Partículas» y «Movimiento» de la configuración |
| **Sonidos del editor** | suaves y digitales para duplicar, colocar, ajustar deslizadores, herramientas, fotogramas y lo que no tenga carpeta propia; con tono distinto cada vez, tope por momento (de 20 «tic» seguidos suenan 3) y volumen/apagado en Herramientas → Sonidos del editor |
| **Recursos** | al subir: se valida (una foto dañada no entra), la misma foto otra vez se reutiliza (huella SHA-256) y si se achica para trabajar ligera **el original se guarda aparte** y va en la copia de seguridad (y vuelve al restaurarla). Miniaturas de 320 px para rejillas y listas. **Revisar recursos** (Más, Guardar o Herramientas): peso, repetidos (unificar), sin usar (quitar, preguntando), fotos enormes (versión ligera conservando el original), archivos que faltan y animaciones que piden mucho. Nada se borra ni se achica sin preguntar |
| **Compartir por WhatsApp** | «Compartir por WhatsApp…» prepara el librito completo para seguir editándolo, el ligero para verlo, o fotos/música/vídeos sueltos, y abre el menú Compartir del teléfono (ahí se elige WhatsApp; ninguna app web puede abrir un chat directo con un archivo). Si el navegador no deja compartir ese archivo (Chrome en Android no deja los .zip), se descarga y explica cómo mandarlo como Documento |

Código nuevo: `runtime/rt-magia.js` (magia y reacciones), `components/curva.js` (curvas a mano), `components/animacion.js` (copiar, pegar y secuencias), `timeline/fotogramas.js` (fotogramas por propiedad), `canvas/fx.js` (efectitos del editor), `components/vivo.js` (animar sólo lo que se ve), `assets/compilador.js` + `components/recursos.js` (revisar recursos) y `components/compartir.js`.

## Fase 12: correcciones — posición fiel, vídeos, pantalla completa, abejita y sonidos

Sólo arreglos y mejoras de lo que ya había (nada se quitó ni se rediseñó).

| | |
| --- | --- |
| **«Probar página» idéntica a la hoja** | la causa: el editor y la prueba medían la pantalla distinto (barras del navegador, teclado, zona segura) y en formato «Automático» cada pieza de un bloque se acomodaba por su cuenta. Ahora la prueba usa exactamente la medida de la hoja (`pantallaDeHoja`) y las piezas de un bloque se anclan juntas (`RT.cajasGrupo`): mismas coordenadas, tamaño, giro, capas y separación. Medido en teléfono vertical, apaisado y computadora: diferencia máxima 1 px; entrar y salir no cambia el diseño |
| **Vídeos** | «Automático» (si el navegador deja; si no, en silencio) o «Al tocar». **Controles**: sólo se ven si están activados; sin controles no hay botón de reproducir, barra ni chip de sonido, pero se sigue pudiendo tocar (pausa o da sonido). Un solo manejador por vídeo (sin dobles), en el editor un toque elige y no reproduce, y al volver a la app siguen los que sonaban |
| **Pantalla completa** | «Probar página» pide la pantalla completa real del sistema (Android y computadora) y la suelta al salir; respeta la zona segura. En iPhone Safari no existe para páginas: usa toda el área visible. El vídeo en pantalla completa ocupa todo sin deformarse |
| **Sin saltos** | la barra de abajo conserva su desplazamiento al repintarse y aparece suave sólo cuando cambia lo elegido |
| **Bloques** | un toque elige el bloque, dos toques una pieza (como antes); ahora una pista breve lo explica la primera vez |
| **Abejita al momento** | consejos cortos la primera vez que mueves (con o sin imán), giras, cambias tamaño, ordenas capas, abres efectos o un vídeo. Cada uno sale una vez (el del bloque, hasta tres), nunca durante un gesto ni con una ventana abierta, y como mucho uno cada 15 s |
| **Sonidos en carpetas** | `assets/sonidos-editor/<categoría>/<acción>/` (ver su LÉEME): interaccion, movimiento, transformacion, organizacion, interfaz, edicion, paginas, multimedia y animaciones. Cambiar un sonido es cambiar archivos; qué carpeta usa cada acción está en una sola tabla (`CARPETA`, `audio/sonidos-editor.js`) |
| **Sonidos en cada acción** | pulsar, elegir/soltar la selección, arrastrar y soltar, desplazar la vista, girar, zoom (una vez por tanda), cambiar tamaño, agrupar/desagrupar, duplicar, eliminar, capas, abrir/cerrar/minimizar/restaurar paneles, lápiz, goma, color, efectos, animaciones, páginas y escuchar canciones. Una vez por acción, nunca por cuadro; los de poca importancia ceden ante uno más importante |
| **Mezcla** | los efectos pasan por un limitador suave (no saturan aunque coincidan) y la música del editor baja un poco mientras suenan y vuelve sola (medido: de 0,45 a ~0,27 y de vuelta a 0,45). Los volúmenes elegidos no cambian |
| **Controles de música** | el botón de música de cada hoja es su control: si se oculta no aparece ningún otro (tampoco el ♪ viejo) y la música sigue sonando |

No probado en aparatos reales: Android, iPhone/iPad Safari y Safari de Mac se comprobaron con Chromium emulando esas pantallas, no en los equipos.

### Fase 12b: ir atrás sin parpadeos, más estabilidad y más sonidos

| | |
| --- | --- |
| **Atrás en las vistas previas** | al pulsar «Atrás» (o el atrás del teléfono) en la vista previa de efectos, transiciones, fondos o «Al tocar», la hoja de la página se agrandaba y volvía a encogerse: la hoja de atrás reaparecía recién al terminar la animación y el lienzo medía a mitad de camino. Ahora vuelve al EMPEZAR a cerrarse y el lienzo mide cómo quedará: un solo movimiento |
| **La hoja vuelve a su sitio** | al abrir y cerrar menús muy rápido la hoja de la página quedaba más chica (teléfono) o corrida (computadora): si un menú se cerraba a mitad de la animación se creía que la habías movido a mano y se olvidaba dónde estaba; en la computadora cada vista previa la subía aunque no la tapara y nunca la bajaba. Ahora recuerda su sitio aunque se cierre a mitad, sólo se aparta si de verdad algo la tapa, vuelve al cerrar y se reajusta si la barrita de la derecha reaparece |
| **Volver a una sección** | sigue donde ibas (antes saltaba arriba) y sin repetir la entrada escalonada (ésa, sólo la primera vez) |
| **Más fluido** | abrir una sección ya no obliga a recalcular el diseño de la pantalla en balde (≈12 % menos al abrir, con la CPU 4× más lenta) |
| **Probado a lo bruto** | atrás doble y rápido, atrás del teléfono dos veces seguidas, cambiar de sección 20 veces seguidas, inspector abierto y cerrado al instante: no queda nada trabado (ni velos, ni hojas a medias, ni la vista previa pegada) y la hoja vuelve exacta |
| **Más sonidos** | atrás en menús, activar y desactivar interruptores, el imán al pegarse a una guía, el menú al mantener presionado, «Probar página», bloquear/desbloquear, ocultar/mostrar (también el ojito y el candado de «Capas»), borrar y reordenar páginas y empezar a escribir un texto. Cada carpeta trae ahora al menos 3 variantes. Sin dobles: «Atrás» no suena además a «cerrar», ni «Probar» además a «abrir» |

### Fase 13: rendimiento (iPhone, Android y computadora)

| | |
| --- | --- |
| **Código desde el teléfono** | el editor comparte el ayudante de segundo plano del libro: mientras no se publique nada nuevo, sus casi noventa módulos salen de la caché sin tocar la red (una sola petición por apertura); al publicar, la primera apertura ya trae lo nuevo, sin mezclar versiones. Detalle en «Rendimiento» del README principal |
| **Módulos de una vez** | `index.html` del editor lleva su lista de `modulepreload` (la rehace `node herramientas/contenido.mjs`, igual que la del libro): el teléfono pide los módulos todos juntos y no en cascada. La primera apertura, ≈11 % antes en el servidor de pruebas, y más en GitHub Pages, que los sirve en paralelo |
| **Sin fugas** | cuatro ciclos enteros (todas las secciones, vistas previas de efectos, inspector y «Probar página»): nodos, oyentes y documentos quietos; la memoria crece ≈0,1 MB por ciclo |

### Fase 14: efectos lindos, un sonido por interacción y Páginas publicadas

| | |
| --- | --- |
| **Estela de acuarela** | al arrastrar sale por DETRÁS del objeto un trazo de acuarela pastel (lila → rosa → durazno), con granito de papel y gotitas si vas rápido; se seca y desaparece solo en ≈1 s y nunca pinta encima del objeto. Un único lienzo con gotas ya dibujadas (cuesta muy poco) y se apaga solo cuando no queda pintura |
| **Elegir** | una cinta de colores que se DIBUJA alrededor y florcitas y estrellitas que se abren con resorte en las esquinas (lila si eliges varios) |
| **Soltar** | una mancha de acuarela que florece debajo y pétalos que se posan; si el imán pegó, brillitos sobre la guía |
| **Colocar, duplicar, borrar** | colocar: halo tibio y confeti de corazones, flores y estrellas que suben y caen con su peso. Duplicar: un fantasma punteado que se asienta. Borrar: nubecitas que se deshacen y pétalos que caen |
| **Zoom** | con dos dedos, rueda, botones o doble toque: un globito con el porcentaje junto a los dedos (lupa con «+» o «−») |
| **Un sonido por interacción** | 55 archivos en `assets/sonidos-editor/`, uno por cosa, con su nombre (`seleccionar-elemento`, `arrastrar-pintura`, `soltar-objeto`, `zoom-acercar`, `zoom-alejar`, `zoom-paso`…). La tabla de qué suena cuándo está en el LÉEME de esa carpeta; para cambiar uno basta poner otro archivo con el mismo nombre. Todos en la misma escala (kalimba, campanitas, marimba, gotitas, pincel, papel, aire), con un poquito de sala para que suenen suaves |
| **Sincronizados** | cada sonido sale en el mismo cuadro que su efecto. Al pellizcar con dos dedos suena un barrido al empezar (sube al acercar, baja al alejar) y un «tin» por escalón, más agudo cuanto más cerca. Arrastrar: pincel al empezar y un roce suave de vez en cuando (más fuerte cuanto más rápido). Lo que se repite seguido (elegir, imán, colocar, duplicar, capas, fotogramas) sube por la escala como una escalerita en vez de sonar igual. Deshacer y rehacer suenan distinto |
| **Páginas publicadas** | nueva opción en la barra de la izquierda. Se conecta tu GitHub una vez (un token sólo para tu repositorio, guardado sólo en ese aparato) y publica el librito en `publicadas/<nombre>/` de tu GitHub Pages, en un solo commit; al actualizar sube sólo lo que cambió y borra lo que ya no se usa. Lista lo publicado con Abrir, Copiar enlace, Compartir y Quitar. Lo publicado va sin `project.json` (no se puede abrir en el editor), con `noindex` y sin decir de dónde viene el clic (`no-referrer`) |

Código nuevo: `canvas/fx.js` (rehecho), `herramientas/sonidos-editor.mjs` (rehecho: un archivo por interacción), `components/secciones/publicadas.js` y `integraciones/github.js`.

### Fase 15: GitHub Pages que no falle, publicar sin token, sonido del menú y 20 recursos nuevos

> Desde la Fase 17 lo de publicar con token o sin token ya no está en el editor:
> todo se publica por M.YNTHN (ver más abajo). Lo demás de esta fase sigue igual.

| | |
| --- | --- |
| **GitHub Pages** | en «Páginas publicadas» hay una sección que dice si GitHub Pages está **encendido** (si está apagado, todo da 404: es lo que pasa cuando un repositorio pasa a privado y vuelve a público). Con token: lo enciende con la rama elegida (la más nueva va primero, no a ciegas la principal), cambia de rama, «Volver a publicar el sitio» y avisa si la última publicación falló. Sin token: revisa si el sitio contesta y explica los 4 pasos a mano con un botón directo a Settings → Pages. Al conectar, si Pages está apagado ya no se elige `main` por descarte |
| **Publicar sin token** | «1 · Descargar el .zip para subir» (sólo para ver: sin `project.json` ni `EditorData/`) → «2 · Subirlo en GitHub» abre `publicar/` de tu repositorio (Add file → Upload files) → la acción **Publicar páginas subidas** lo abre en `publicadas/<nombre>/`, lo apunta en `publicadas/lista.json`, borra el .zip y le pide a GitHub Pages que publique. La lista se lee del sitio público. Rutas raras dentro del .zip (`..`, absolutas) se rechazan |
| **Sonido del menú de recursos** | sacar y guardar el menú (riel, cajón del teléfono que sigue al dedo, su hojita, la X, el velo o «atrás») suena con su propio sonido: `abrir-recursos` (una cajita mágica que se abre) y `cerrar-recursos`. Cambiar de sección con el menú abierto sigue sonando a herramienta; nunca suenan dos a la vez |
| **20 recursos nuevos** | Elementos (se tocan): corazón latiendo, sobre con carta, girasol, globos de corazón, gatito, luna dormilona, reloj de arena, frasco de estrellas, arcoíris, taza de café, plantita, osito, fresita, nubecita de amor. Efectos animados: pétalos de sakura, hojas de otoño, nieve suave, notas musicales, polvo de hadas (sigue el dedo), destellos arcoíris. Todos transparentes, ligeros (DPR ≤ 2, pausan en segundo plano) y con `prefers-reduced-motion` |

Código nuevo: `herramientas/publicar-subidas.mjs`, `.github/workflows/publicar-subidas.yml`, `publicar/LÉEME.md`; cambios en `integraciones/github.js`, `components/secciones/publicadas.js` y `audio/sonidos-editor.js`.

### Fase 16: tu propio servidor (Termux), cuentas y publicaciones/ a pantalla completa

| | |
| --- | --- |
| **Tu servidor** | `servidor/` (Python, sólo biblioteca estándar) corre en un teléfono viejo con Termux: cuentas propias (registro con aprobación o invitación, administrador/editor), el **token de GitHub cifrado allá** (nunca en el editor ni en el repositorio), un panel web para almacenamiento, publicaciones, proyectos, usuarios, GitHub, túnel y actividad, y un túnel https de Cloudflare. Guía completa: `servidor/LÉEME.md` |
| **Editor ↔ servidor** | Páginas publicadas → **Tu servidor**: se empareja con el enlace del panel (`#servidor=…`), solo (servidor.json en tu sitio) o pegando la dirección; se entra con usuario y contraseña del servidor (sesión Bearer, nada de GitHub) y se publica con barrita de avance. Mis publicaciones (ver, copiar, compartir, actualizar con el mismo enlace, subir a GitHub, quitar) y copias de proyectos en el servidor (guardar y abrir como borrador nuevo). Código: `integraciones/servidor.js` |
| **publicaciones/** | todo lo publicado (servidor, token o sin token) va a `publicaciones/<nombre>/` con `publicaciones/lista.json`; si el nombre ya existe, `<nombre>-2`, `-3`… (actualizar es aparte) |
| **Visor a pantalla completa** | lo publicado lleva `runtime/visor.js`: carga con un corazón que late, botón de pantalla completa que aparece al tocar (y tecla F), pantalla que no se apaga, manifiesto e iconos para «Agregar a inicio» (se abre a pantalla completa). Es sólo para ver: sin `project.json`, con `soloVer`, y el editor se niega a abrirlo |

### Fase 17: M.YNTHN para todos, Exportar con tres opciones, Detallitos y menú principal

| | |
| --- | --- |
| **Menú principal** | lo primero al abrir el editor (el editor se carga por detrás): **Entrar al editor**, **Detallitos** (con globito si hay nuevos), **Iniciar sesión o crear cuenta** (ahí mismo) o Salir de mi cuenta, y Volver al librito. Básico y lindo, con corazoncitos que flotan |
| **M.YNTHN** | el servidor de `servidor/` ahora es **público**: cualquiera crea su usuario y contraseña y entra al momento (nada de tokens, direcciones ni GitHub en el editor; sólo iniciar sesión). El editor lo encuentra solo (`servidor.json` de tu sitio) |
| **Exportar** | el botón Exportar (en el teléfono: Más → Exportar…) abre una hoja con tres opciones: **Descargar página completa** (el .zip de siempre), **Publicar en servidor M.YNTHN** (entrar si hace falta → publicar con barrita → enlace, ver, copiar, compartir) y **Enviar Detallito** |
| **Páginas publicadas** | rehecha: sólo M.YNTHN. Tu cuenta, Publicar, **Mis páginas publicadas** (ver, copiar, compartir, actualizar, subir, quitar) y **Copias de mis proyectos** agrupadas por proyecto, con lo que ocupas de tu espacio |
| **Copias al guardar** | cada vez que guardas **a mano** (Guardar borrador ahora o Ctrl+S) se sube una copia completa del proyecto a tu carpeta de M.YNTHN (una por minuto como mucho; el autoguardado no sube nada). Se abre en cualquier aparato como borrador nuevo |
| **Detallitos** | menú completo a pantalla entera que se abre con una transición en círculo desde el botón, burbujitas y chispitas, y se cierra con atrás (botón, Esc o el atrás del teléfono, paso por paso). **Vincular a tu Amorcito**: tu código único `AMOR-XXXX-XXXX` (copiar, compartir, otro código) y un lugar para pegar el de tu amorcito (con «Pegar»); al vincular, los dos corazones se juntan. Luego: **Mandar esta página** (título, mensajito, un sobre que sale volando) y la colección en notitas: **De mi amorcito** (con «Nuevo») y **Mis enviados**. Abrir uno lo muestra en una ventanita aislada, a pantalla completa, «Guardar en mis borradores» o quitarlo de tu colección. La pastilla de arriba dice si tu amorcito está **en línea** |
| **Avisos** | cada 45 s (y al volver a la app) se pregunta si llegó algo: globito en Exportar y en Más, sonidito y un aviso «Verlo» |

Código nuevo: `components/menu-principal.js`, `components/exportar-menu.js`, `components/detallitos.js`, `components/cuenta.js`, `components/myn.js`, `styles/myn.css`; `integraciones/servidor.js` rehecho; `components/secciones/publicadas.js` rehecho; `export/exportar.js` puede armar una sola página (`soloPaginas`) con su proyecto. Se quitaron `integraciones/github.js`, `herramientas/publicar-subidas.mjs`, su acción y `publicar/`.

### Fase 18: M.YNTHN que prende fácil, menú principal nuevo y vista previa del detallito

| | |
| --- | --- |
| **Servidor** | instalar = un asistente de 3 pasitos en Termux (lo necesario, tu administrador, GitHub) que lo deja prendido y abre el panel; el código de instalación ya no cambia solo (era el «no es ese») y en el mismo teléfono ni se pide; `librito` solito lo prende o dice cómo va; el túnel se prueba desde internet y se reabre si no contesta; la dirección se reanuncia hasta que entra. Detalles en `servidor/LÉEME.md` |
| **Menú principal** | rediseñado: un librito que pasa sus hojas, saludo según la hora, tu cuenta arriba (con puntito verde), botón grande «Entrar al editor» con destello, dos tarjetas (Detallitos —con el estado de tu amorcito y los nuevos— y tu cuenta), auroras de fondo y corazones que suben. Con mouse, la tarjeta se inclina apenas |
| **Vista previa al mandar** | en Detallitos, la página se ve **terminada** (el mismo reproductor del librito, sin sonido) en un teléfono chiquito junto al sobre, con una notita que repite tu mensajito mientras escribes. Al tocarla se ve en grande y se puede tocar como la verá. Al enviar: la página entra al sobre, se cierra con su sello, late mientras sube y sale volando con chispitas; si falla, el sobre se abre y la página vuelve a salir |
| **Conexión** | si el teléfono del servidor se reinició y cambió de dirección, el editor busca la nueva (sin esperar la caché de GitHub Pages) y reintenta solo; si no contesta, lo dice claro («puede estar apagado o sin internet; tus cosas siguen en este aparato») |

### Fase 19: tu nube en M.YNTHN — tus libritos en cualquier aparato

| | |
| --- | --- |
| **Para quién** | para todos los que usan el editor: nadie instala nada. Abren el enlace, crean su cuenta (al momento) y entran; sólo el dueño del servidor tiene Termux |
| **Se guarda solo en tu nube** | todo se guarda primero en el aparato (al instante, sin internet) y ~10 s después se sube a tu nube **sólo lo que cambió**: el `project.json` del librito y cada foto, canción o video que falte, reconocido por su huella SHA-256 (lo que ya está no se vuelve a subir). Los archivos suben en partes de 8 MB y, si se corta, siguen donde quedaron. Al entrar a tu cuenta se suben también los demás libritos de ese aparato (`integraciones/nube.js`) |
| **Desde otro aparato** | en «Tus borradores» salen los de aquí y los de tu nube, cada uno con su etiqueta: *En tu nube*, *Sólo en este aparato*, *Hay uno más nuevo en tu nube*, *Cambió en dos aparatos*. Tocar uno que sólo está en la nube lo baja entero (con barrita) y lo abre con el **mismo** id |
| **Dos aparatos a la vez** | al abrir un librito, o al volver a la pestaña, si en la nube hay uno más nuevo y aquí no lo tocaste, se trae solo («Traje la versión más nueva…»). Si cambió en los dos, pregunta: **La de aquí**, **La de mi nube** o **Las dos** (la de aquí queda como librito aparte y también sube). Nunca se pisa sin preguntar |
| **Borrar** | «Borrar de este aparato» (en tu nube sigue) o «Borrar de todos lados». Si se borró de la nube desde otro aparato, aquí no se revive: queda sólo aquí, con «Subirlo otra vez» |
| **Guardar a mano** | además de subirlo ya, deja una **copia** en tu nube (no duplica fotos ni videos). «Copias de mis proyectos» las muestra por librito y abre cualquiera como borrador nuevo (con sus fotos con otro nombre, para no chocar). Las copias .zip de antes siguen ahí |
| **Ajustes** | la configuración del editor, sonidos, letras, colores y extras también viajan (gana el último que cambió) |
| **Publicar y Detallitos** | las fotos y videos ya están en la nube, así que el .zip lleva sólo su huella (`publicar.json` → `nube`) y el servidor los pone: lo que cruza el túnel es chiquito aunque el librito pese cientos de MB. En el servidor, los archivos de más de 20 MB van a GitHub con `git push` (adiós «Sorry, your input was too large to process») |
| **Se ve** | el indicador de guardado lleva un puntito: verde al día, latiendo subiendo, hueco sin conexión, naranja si hay que elegir o la nube está llena. Su panel tiene «Tu nube · M.YNTHN» con lo que pasa y «Subir ahora» |
| **Arreglos** | en la computadora, el «⋯» de cada borrador del inicio estaba escondido (lo tapaba la regla del «Más» de la barra): ya se ve; «1 página» en singular |

### Fase 20: menú principal y Detallitos nuevos, tu perfil, emparejamiento animado y sin parpadeos

| | |
| --- | --- |
| **Menú principal** | un álbum de los dos: tu foto y la de tu amorcito en polaroids con cinta washi, unidas por un hilo rojo con un corazón que late (y su puntito verde si está en línea). Debajo, **cuántos días llevan juntos** (el número sube al abrir) y **lo que viene**: aniversario, mesiversario o un cumpleaños (el día mero, la etiqueta festeja). Sin vincular: tu polaroid y una vacía que invita a vincularse. Luego «Crear librito», el botón grande y tres tarjetas: Detallitos, Mis libritos y Mi perfil. Fondo de luces suaves, corazones y destellos |
| **Tu perfil** | toca tu foto arriba (o «Mi perfil»): foto (la eliges, la mueves con el dedo y la acercas en un círculo; sube recortada y chiquita), tu nombre, tu cumpleaños y «somos novios desde» (es de los dos). Ahí mismo, tu amorcito y «Salir de mi cuenta». Se guarda en M.YNTHN y una copia chiquita en el aparato, para que todo se vea al instante (`components/perfil.js`) |
| **Detallitos** | arriba, sus dos fotos con su corazón y el puntito en línea; las pestañas «De ‹su nombre›» / «Mis enviados» con una lucecita que se desliza; cada notita lleva la foto de quien la mandó; la hoja para escribir tiene renglones y cinta. Las pantallas salen al instante con lo que ya se sabe y se ponen al día por detrás (nunca en blanco) |
| **Vincular** | una escenita: tu foto, el hilo rojo con su lucecita y un «?» que se mece. Tu código sale en fichitas que se voltean una por una; el de tu amorcito se escribe solito con su formato (AMOR-XXXX-XXXX) y llena 8 corazones con un «tic» por letra. Al vincularse: su foto aparece de un brinco, se acercan, el hilo se recoge en un corazón grande con chispitas y campanitas, y todo crece en un círculo hacia sus detallitos. Al desvincularse, se separan y el hilo se suelta |
| **Transiciones** | cada camino la suya, con su sonido (`components/transiciones.js`): el perfil se abre como una **hoja que se da vuelta** y regresa igual; tu cuenta **gira como una tarjeta**; al entrar, todo **crece en un círculo** desde el botón; vincular gira; un detallito **sale de su sobre**; la vista previa **se acerca**; atrás **se desliza**. Sonidos nuevos hechos aquí mismo (brillo, giro, sobre, latido, campanas, separar y el «tic» del código), cambiables poniendo un archivo con su nombre en `assets/sonidos-editor/` |
| **Parpadeos** | la causa: el menú y Detallitos se volvían a armar enteros (con sus animaciones de entrada) cada vez que llegaba un latido, y el «visto hace…» de tu amorcito cambia en **cada** latido (cada 45 s); además, el globito de Exportar se quitaba y se volvía a poner. Ahora sólo se cambia el pedacito que cambió (un nombre, una foto, el puntito en línea, el número del globito). Fuera también el vidrio esmerilado y los desenfoques grandes animados del fondo (lo más pesado y lo que parpadeaba en Android): ahora todo se mueve con transform y opacity |

### Fase 21: menos parpadeos, más fluido y toques que se sienten

Medido con un detector propio que graba la pantalla cuadro por cuadro con el procesador 4 veces más lento (como un teléfono): destellos, animaciones que se reinician solas, saltos de diseño, tareas largas y cuadros por segundo, antes y después.

| | |
| --- | --- |
| **Animaciones que repintaban** | el destello del botón grande se movía con `left`; los puntitos «en línea», el brillo de las notitas nuevas y el botón «Vincularnos» latían con `box-shadow`; el brillito de la vista previa movía un fondo. Todo eso se repintaba en **cada cuadro**. Ahora son capitas aparte que sólo cambian transform y opacity (las mueve la tarjeta de video, no el procesador) |
| **La tarjeta del menú** | ya no lleva una perspectiva 3D fija (dejaba el texto borroso y una capa enorme siempre encendida): sólo se inclina cuando mueves el mouse |
| **Letras que saltaban** | el menú espera a que estén sus letras (Caveat y Jost) antes de aparecer —como mucho un segundo— y, la primera vez en un aparato, también a tu perfil: así no se ve primero con otra letra ni «sola» y luego cambia de golpe. El contador de días empieza cuando ya se ve |
| **Cambios suaves** | si cambia la fecha o lo que viene, esa parte crece o se encoge suave en vez de empujar todo; las fotos nuevas se preparan antes de ponerse (nunca un circulito vacío un instante); la lista de borradores sólo cambia las filas que cambiaron cuando llega tu nube; el «Guardado» del teléfono se asoma como mucho cada 30 s (la barra ya no baila a cada cambio); el velo de los menús sólo se desenfoca con mouse |
| **Al tocar** (`components/tacto.js`) | cada botón suelta una **onda** suave desde tu dedo (rosita; blanca en los de color) y los botones principales, unos **corazoncitos** y una vibración chiquita en Android. Nunca en la hoja que editas ni en «Probar página». Con «sin movimiento» o calidad baja, no hay |
| **Al desplazar** | la cabecera de cada panel se separa con una sombrita en cuanto bajas; las fichas y los borradores **van apareciendo** al llegar a la vista (lo hace el navegador en la tarjeta de video; donde no se puede, simplemente están) |
| **Resultado** (teléfono simulado) | menú de **41 a 51–54** cuadros por segundo; 0 destellos; el salto al arrancar desapareció; tareas largas del arranque de 1,8 s a 1,1 s en total. En computadora, el menú de **~38 a ~48**; editor y Detallitos igual que antes |

### Fase 22: tus propios sonidos, el menú álbum con su gatito y la colección de los dos

| | |
| --- | --- |
| **Sonidos que tú cambias** (`assets/sonidos-editor/`) | **todo** lo que suena en el editor tiene un nombre: el menú, Detallitos, las reacciones, el gatito, la abejita y los secretos. Pon ahí tu `nombre.mp3` (o .m4a, .ogg, .aac) y suena el tuyo en lugar del de fábrica; el nombre no distingue mayúsculas, acentos ni espacios («Reacción te amo.mp3» sirve para `reaccion-te-amo`). Si pones `nombre-2.mp3` y `nombre-3.mp3`, se turnan sin repetir el último. La lista completa y qué es cada uno: `assets/sonidos-editor/LÉEME.md`. El catálogo se rehace solo al subir (o con `node herramientas/contenido.mjs`) |
| **Los de fábrica** | rehechos todos con timbres de **cristal, vidrio y arpa** (campanitas con armónicos de copa, nada de silbatos ni «boing»), con su sala de eco suave, y **tres versiones de cada uno** en tonos distintos que se turnan: nunca suena dos veces igual seguido. Los que suenan muy seguido (elegir, mover, zoom, deslizar) tienen una sola para no cansar. Se hacen con `node herramientas/sonidos-editor.mjs` |
| **Menú principal** (`components/menu-principal.js`, `album-arte.js`) | ahora es un **álbum de recortes**, como la foto: papel con textura, cuadrícula y ramitas; arriba el corazón pixelado, M.YNTHN y su lema, y tu nombre en una etiqueta rasgada con coronita. Sus dos fotos en **polaroids con cinta washi** que caen y se mecen, unidas por el **hilo rojo** con su corazón y la notita «Juntos siempre es mejor». La tarjeta rasgada con clip dice **cuántos días llevan juntos** y lo que viene («Faltan 3 días para el cumple de…», mesiversario, aniversario) con su **barrita que se llena**. El botón grande «Crear librito» y a su lado el **gatito negro dormido**: respira, mueve la cola y la cabecita y suelta sus «z»; si lo tocas, ronronea y suelta corazoncitos. Las tres cartas (Detallitos, Mis libritos, Mi perfil) caen de una en una; abajo la cinta oscura «Volver al librito», la foto de la esquina y «Cada página también es un beso». Todo con transform y opacity, en pausa hasta que están las letras y tu perfil |
| **Detallitos desde el menú** | sólo **la colección de los dos**, nada de publicar ni mandar. Cada página con su **portadita** (una miniatura de su primera hoja, dibujada al mandarla), una etiqueta con la cara y **«Yo»** o **el nombre de quien la mandó**, el título y la fecha; separadas por mes, con filtros Todas / De ‹su nombre› / Mías, y se desplaza suave. Las que te llegaron y no has abierto dicen «Nueva». Las de antes, sin portadita, llevan una tapita de colores hecha con su color |
| **Reacciones** (`components/reacciones.js`) | a lo que te mandó le pones una: **te amo, me encantó, lloré, abrazo, beso o me reí**. Cada una con su dibujito, su lluvia (corazones que suben, destellos dorados, gotitas que caen despacio, aros tibios, besitos, burbujitas) y **su sonido de cristal en tres versiones**. Tocar la misma la quita. Quien la mandó ve tu reacción en la portadita y en la página, y le llega un aviso («‹nombre› te dijo «te amo»») que abre la colección. Necesita M.YNTHN 1.5.0 (`librito actualizar`) |
| **Mandar** (Exportar → Enviar Detallito) | igual que antes, y la tarjeta «Nuestra colección» con las miniaturas de las últimas lleva a la colección |
| **Resultado** (teléfono simulado, procesador 4 veces más lento) | el menú álbum va a **56–59** cuadros por segundo (antes 51–54), 0 destellos; Detallitos y el editor a 61 |

### Fase 23: sonidos tibios, toques que siguen al objeto, atrás al menú y portaditas para todas

| | |
| --- | --- |
| **Sin brillitos** | el menú de recursos ya no suena a campanitas agudas: se desliza como papel, hace un «plop» de burbujita con un golpecito de madera y un acorde tibio de **piano de fieltro**. Igual se rehicieron los demás que eran brillitos (cerrar recursos, entrar a tu cuenta, aplicar efecto o animación, probar, publicar, «listo», vincularse, abrir un detallito o la colección, colocar y duplicar); las reacciones siguen de cristal pero una octava más abajo y sin siseo. Todos con sus tres versiones y cambiables con tu `nombre.mp3` |
| **Los toques siguen a lo que tocas** (`components/tacto.js`) | la onda nace **dentro** del botón o la carta que tocaste, así que si se desliza, se encoge o se va con la pantalla, la onda va con él (antes se quedaba fija donde estaba); los corazoncitos también lo acompañan. En el editor, la cinta y las florcitas de elegir, el confeti de colocar y la mancha de soltar **siguen al objeto** si lo arrastras justo después o haces zoom (`canvas/fx.js`) |
| **El gatito** | al tocarlo ya no sale onda, ni recuadro, ni lluvia: sólo sus **Zzz** que flotan (y su ronroneo) |
| **Atrás = menú principal** (`components/salir.js`) | la flecha de arriba del editor (dice «Menú» si hay espacio) y el «atrás» del teléfono cierran primero lo abierto y luego te regresan al **menú principal**, guardando por detrás, sin preguntar. Desde «Crear librito», atrás también vuelve al menú. Sólo en el menú principal, atrás pregunta si te vas del todo; para ir al librito está «Volver al librito» abajo |
| **Portaditas para todas** (`components/portadita.js`) | las páginas que se mandaron antes de que existieran las portaditas ya no se quedan con la tapita de colores: al asomar en la colección, el editor dibuja su primera hoja con su paquete (de una en una, sólo las que se ven) y la sube, así a los dos ya les sale para siempre. Las nuevas se dibujan más nítidas (480 px) |
| **Estabilidad** | abrir y cerrar el menú muchas veces no deja nada acumulado (ondas, corazones, grupos de efectos, menús viejos); probado con 12 vueltas seguidas en teléfono y computadora, sin errores |

### Fase 24: todos los sonidos en pixel art

| | |
| --- | --- |
| **Los 82 sonidos, rehechos** (`herramientas/sonidos-editor.mjs`) | todo lo que suena en el editor ahora es **pixel art**, como una consola de 8 bits: cuadrada al 12, 25 y 50 %, triangular de 4 bits y ruido de consola, con el tono y el volumen cambiando a pasitos (eso es lo que suena «a pixel»). Pero **suaves y serios**: registro grave y medio, un pasa-bajos al final para que nada chille, sin fanfarrias, sin estrellitas, sin campanitas agudas; los que abren algo llevan un eco cortito de consola |
| **Ninguno igual** | cada sonido tiene su propia figura (notas, intervalos, onda y ritmo) y sale en tres versiones que se turnan; se comprobó que ningún archivo se repite ni quedó igual al de antes |
| **La abejita y el huevito** | ahora también traen sus sonidos de fábrica en pixel art (su voz es un «blip» de consola que cambia de tono, como en los juegos), y siguen siendo cambiables con tu archivo |
| **Si falta un archivo** | el sonidito de respaldo que hace el editor también es de consola (triangular y cuadrada, filtradas) |

### Fase 25: sonidos entre «Cute UI / Pop» y «Glass UI»

| | |
| --- | --- |
| **Los 82 sonidos, rehechos otra vez** (`herramientas/sonidos-editor.mjs`) | en lugar del pixel art, una mezcla de dos estilos de interfaz: **cute / pop** (burbujitas redondas que hacen «plop» hacia arriba o hacia abajo, pulsaditos de madera suave, gotitas) y **glass / glassmorphism** (el «tink» limpio de una copa, copas que se quedan sonando y el aire de un vidrio esmerilado cuando algo se abre o se desliza). Por ejemplo: tocar un botón es una burbujita con un filito de cristal; abrir recursos, un panel de vidrio que se desliza y asienta con un «plop» y una copa; guardar, una copa con su tink |
| **Suaves y sin repetirse** | nada de cascadas de notas ni fanfarrias (como mucho dos o tres notas, como un acorde), registro medio, un pasa-bajos suave y una sala chiquita en los de vidrio. Cada sonido tiene su propia figura y tres versiones; se comprobó que ningún archivo se repite ni quedó igual a los del pixel art ni a los de antes |
| **Si falta un archivo** | el respaldo vuelve a tonos redondos (de burbuja y copa), filtrados |

### Fase 26: sonidos de interfaz profesionales

| | |
| --- | --- |
| **Los 82 sonidos, rehechos** (`herramientas/sonidos-editor.mjs`) | con el criterio de los sonidos de un sistema operativo o una app de trabajo: las interacciones (tocar, elegir, soltar, teclas, interruptores, seguros) son **toques táctiles**: un contacto cortísimo y la resonancia de un material suave (polímero, madera mate o metal suave) que se apaga enseguida; lo que se abre o se desliza (menús, recursos, hojas, páginas) es **aire limpio** filtrado, sin temblores; y sólo los avisos (guardar, listo, error, publicar, Detallitos, reacciones) llevan **tono**, de piano eléctrico suave (FM), todos en re mayor y nunca más de dos o tres notas |
| **Cortos y discretos** | los frecuentes duran alrededor de una décima de segundo y suenan bajito; la sala es casi imperceptible. Cada uno con su propia figura y tres versiones: ningún archivo se repite ni quedó igual a los de las fases 23, 24 y 25 |

### Fase 27: la estela al mover objetos, precisa y más linda

| | |
| --- | --- |
| **Precisa** (`canvas/fx.js`) | antes eran manchitas sueltas que salían del borde de atrás según una dirección «suavizada» (se atrasaba en las curvas y a veces salía por otro lado). Ahora es **una sola cinta continua** que pasa exactamente por donde pasó el centro de lo que arrastras (también si el imán lo pegó a una guía), suavizada con una curva que pasa por cada punto: sin esquinas ni huecos aunque lo muevas rápido. Sale de detrás del objeto y nunca pinta encima |
| **Linda, con el mismo estilo** | sigue siendo acuarela pastel: un velo ancho y un centro más intenso, el borde de agua que deja la acuarela al secarse, el granito de papel y un degradado entre dos tonos que cambian en cada arrastre; se afila hacia la cola y, si vas rápido, salpica unas pocas gotitas. Al soltar (o si te quedas quieta) se seca encogiéndose hacia el objeto |
| **Medido** | en teléfono y computadora: la pintura está justo sobre el camino recorrido, nada a 70 px de él, nada encima del objeto, al soltar no queda ni un pixel y el arrastre va a 59–60 cuadros por segundo |

### Fase 28: correcciones importantes

| | |
| --- | --- |
| **Ya no se añaden cosas solas** (`components/tacto.js`) | en el teléfono (sobre todo en iPhone), el «+» abre su menú, la pestañita el cajón de elementos y GIFs/Stickers su hojita justo donde está el dedo; el «clic» de ese mismo toque caía sobre lo que aparecía y **añadía una ficha sin querer** o **cerraba la hojita en el acto** (por eso parecía que GIFs o Stickers no funcionaban). Ahora un clic sólo cuenta si cae en lo mismo que se tocó al bajar el dedo; los del teclado y los de una etiqueta a su casilla, siempre |
| **Botones para pasar página** (`runtime/rt-player.js`) | si la hoja trae sus propios botones («En esta página»), las flechas del librito ya no salen encima (antes eran **4 botones**); los que no tienen a dónde ir se esconden («volver» en la primera hoja, «seguir» en la última, los dos en una página suelta) y en «Probar página» funcionan de verdad |
| **Un solo botón de música** | en el librito exportado (lo que le llega a ella) las hojas llegan de una en una y el ♪ del librito salía junto al botón de música de la hoja; ahora se mira en cada hoja y nunca se duplica |
| **Se ve igual en cualquier pantalla** (`export/exportar.js`) | el librito exportado (Detallitos, publicar, descargar) guarda la pantalla con que se ve en el editor y **sólo se escala**: una hoja automática hecha en la compu ya no se rearma para el teléfono de ella (ahí se amontonaba todo). Si la hoja es acostada y el teléfono está parado, una pastillita invita a girarlo |
| **Probar página en un celular** (`components/prueba.js`) | un escenario oscuro con el brillo del color de tu página y, al centro, un celular (marco, isla, botones y reflejo); tu página va dentro con su pantalla exacta. Entra subiendo desde la hoja con un rebote suave y un destello en el vidrio, y al terminar regresa a la hoja. Fluido: sólo transform y opacidad (fuera los desenfoques animados) y la página carga cuando el celular ya llegó. Se puede pasar de hoja ahí mismo |
| **Portaditas bien acomodadas** | en la colección, la portadita se ve **entera** (antes se recortaba al centro: se perdía el título de las páginas altas y los lados de las anchas), como una hojita con sombra sobre un velo de sus propios colores |
| **Medido** | en teléfono y computadora simulados: el clic fantasma no añade nada y un toque de verdad sí; GIFs y Stickers se quedan abiertos; Probar entra a 56–59 cuadros/s con el celular entero en pantalla, sin flechas repetidas, «siguiente» pasa de hoja y al terminar todo vuelve; la página exportada se arma con la misma hoja en el teléfono |

### Fase 29: ver un detallito dentro de un celular y reacciones exageradas

| | |
| --- | --- |
| **La página, en un celular** (`components/detallitos.js`) | al abrir un detallito, su página sale dentro del mismo celular de «Probar página». Ya no se abre tal cual se subió (con su reproductor de entonces, la portada negra «Toca para abrir», botones repetidos o todo amontonado): se arma con su paquete y el **reproductor de hoy**, así **todas las páginas ya subidas se ven bien** sin volver a mandarlas: directo, con sus botones funcionando y con la pantalla con que se hicieron (las de antes, con su hoja base) |
| **Nada se tapa** | el celular se ajusta para que el mensaje, quién la mandó y las reacciones quepan a la vista (antes la barra de reacciones tapaba el mensaje) |
| **Ver en grande** | el mismo celular a pantalla completa, en su escenario, **sin recargar** la página; «Cerrar» o el atrás del teléfono lo regresan |
| **Reacciones exageradas, sin estrellas** (`components/reacciones.js`) | toda la pantalla se tiñe un instante de su color, su dibujo brota **gigante** al centro (con rebote, late y se va flotando) y una lluvia del doble de piezas, más grandes y que llegan lejos. «Me encantó» ya no es una estrellita: es una carita con ojos de corazón y su lluvia son corazones dorados y rosas con burbujitas de luz |
| **Sus sonidos, más bonitos** | más largos y tibios, de piano eléctrico sobre un colchón suave: «te amo» con un latido y un acorde que se abre nota a nota; «me encantó», tres notas que suben y quedan cantando; «lloré», una melodía tierna que baja; «abrazo», un acorde grave que crece y te envuelve; «beso», un besito y una nota que sube; «me reí», notitas que rebotan. Tres versiones de cada una |
| **Medido** | en teléfono (360×780) y computadora: la página carga en el celular con el reproductor de hoy, sin portada, celular + mensaje + reacciones caben sin taparse, la reacción pone velo, dibujo gigante y 30 piezas sin ninguna estrella, «Ver en grande» crece sin recargar y atrás lo regresa; sin errores |

### Fase 30: Mensajitos (el chat de los dos), el detallito como la foto y sin zoom

| | |
| --- | --- |
| **Mensajitos** (`components/chat.js`) | un chat lindo dentro de Detallitos: tus burbujas a la derecha (rosas), las suyas a la izquierda con su foto, por día («Hoy», «Ayer»…), pegaditas cuando se mandan seguido; sólo emojis = grandotes. Se entra desde el menú principal («Mensajitos», con el globito de los que no has leído), desde la colección y desde cada detallito («Contestarle con un mensajito») |
| **GIFs y stickers encima** | GIF → se manda como mensajito. Sticker → eliges uno y **tocas el mensajito donde lo quieres pegar** (el tuyo o el suyo): ahí se queda, chuequito, y lo ven los dos (hasta 8 por mensajito). Buscador de GIPHY con sugerencias («te amo», «abrazo», «beso»…) |
| **Reaccionar** | tocar su mensajito abre su menú: las seis reacciones de las páginas (con su fiesta y su sonido), «Pegarle un sticker», «Copiar»; en los tuyos, «Borrar para los dos». Si tu amorcito reacciona a lo tuyo con el chat abierto, también hay fiesta |
| **Se desliza y llega solo** | abre en lo más nuevo; al subir se cargan los de antes de a poquito sin perder dónde ibas; lo nuevo llega solo (al instante desde la Fase 31) con su sonido, se marca «visto» y, si estabas leyendo arriba, sale «↓ 1 nuevo». Con el chat cerrado, el latido (cada 25 s) avisa «te mandó un mensajito» |
| **Seguro** | lo que escriben se pone siempre como texto (nunca HTML); el servidor sólo acepta GIFs y stickers de GIPHY (`media*.giphy.com`/`i.giphy.com`); sólo quien lo recibió reacciona y sólo quien lo mandó borra. Necesita el servidor 1.6.0 (`librito actualizar`) |
| **Sonidos nuevos** | `mensaje-enviar` (un airecito y dos notas que suben), `mensaje-llega` (dos notas tibias de marimba) y `sticker-pegar` (se despega y se aprieta), en el mismo estilo profesional, con sus tres versiones |
| **El detallito, como la foto** (`components/detallitos.js`) | el celular **grande** (lo más que quepa), debajo su mensajito **escrito a mano**, quién la mandó, «Ver en grande» (rosa, con ojito) y «Guardar en mis borradores» (lila) **lado a lado**, las reacciones sueltas y más grandes (sin tarjeta), «Contestarle con un mensajito» y **«Más detallitos»**: sus otros, con portadita, mensajito, cuándo y su reacción (tocar uno lo abre ahí; atrás regresa a la colección). «Quitar» quedó como enlace discreto. En la compu: el celular a la izquierda y todo lo demás a su lado. Lindo también en modo oscuro |
| **Sin zoom donde no hace falta** | en Detallitos, el chat y el menú principal ni pellizcar ni tocar dos veces agrandan la página (sólo se desliza); en «Probar página» y en el celular de los detallitos, pellizcar la página ya no agranda todo el editor; los campos de texto tienen letra de 16 px (el iPhone no se acerca al escribir); y la colección ya no hace zoom cada vez que llega un latido o una reacción |
| **Medido** | en teléfono (360×780, claro y oscuro) y computadora: mandar, recibir solo, texto nunca HTML, GIF, sticker pegado donde tocaste, reaccionar con fiesta, su reacción a lo tuyo, borrar, subir para ver lo de antes, atrás cierra lo de encima y luego sale, globito del menú; el detallito con celular grande, botones lado a lado, reacciones sin tarjeta, «Más detallitos» y atrás a la colección; y siguen pasando Probar página, toques fantasma, la estela y los 237 sonidos. No probado en un iPhone ni un Android de verdad |

### Fase 31: Mensajitos como la foto, stickers que se arrastran y dibujar en vivo

| | |
| --- | --- |
| **Como la foto** (`components/chat.js`) | arriba, su foto con un corazoncito, «Mensajitos ♡», «con Maru ♡» y la pastilla «Siempre juntos ∞»; el fondo rosita con corazones dibujados a mano y «Tú y yo siempre»; «Hoy» entre corazoncitos; tus burbujas rosas con letra a mano, su hora y ✓✓ (rosas cuando ya lo vio); las suyas blancas con la hora adentro; los GIF con marco rosa y los stickers solitos, sin burbuja. Lindo también en modo oscuro |
| **Videollamada y llamada** | dicen «Ay ora jeje» (todavía no llaman). El 🎤 también, hasta que haya notas de voz; en cuanto escribes, se vuelve «mandar» |
| **Ánimos** | Happy, Sad, Hot y Hormonal, con sus dibujitos (nube feliz, nube con lagrimita, llamita y diablita): por ahora sólo rebotan al tocarlos |
| **⋮ Ajustes y privacidad** | un menú que se abre animado: sonidos del chat, avisos de mensajitos, fondo con corazoncitos y letra grande (en este aparato); y en privacidad: **mostrar mi «visto»** (si lo apagas, tu amorcito ya no ve cuándo leíste), **guardar una copia del chat** (.txt) y **borrar mis dibujos** |
| **+ Cositas** | un menú lindo con Dibujar, Espacio, Stickers y GIFs, y un lugar para «más cositas muy pronto» |
| **Stickers cute que se arrastran** | etiquetas tiernas (Milk & Mocha, Bubu Dudu, Mochi, ositos, gatitos…) y nada de stickers viejitos (los subidos a GIPHY antes de 2018 no salen). Tocar uno lo manda solito; **mantenerlo y arrastrarlo lo pega donde lo sueltes**, en cualquier parte del chat (la lista se mueve sola cerca de las orillas), y tu amorcito lo ve ahí mismo. Los tuyos se vuelven a arrastrar, o se sueltan en el botecito para quitarlos |
| **Dibujar en vivo** | con el dedo en todo el chat: 6 colores, 3 grosores, deshacer y **«+ Espacio»** (más lugar abajo para dibujar sin mandar ningún mensaje; lo tienen los dos). Tu amorcito ve el trazo **mientras lo haces**. Con un dedo se dibuja y con dos se desliza |
| **Todo al instante** | el chat se queda esperando al servidor (hasta 22 s) y éste contesta en cuanto cambia algo: mensajitos, reacciones, stickers y dibujos llegan al momento. Con un servidor viejo, pregunta cada 2.5 s |
| **Dónde queda cada cosa** | los stickers libres y los dibujos se guardan pegados a un mensajito: a lo ancho, en proporción; a lo alto, en px desde ese mensajito. Así caen en el mismo lugar en cualquier teléfono (en pantallas de distinto ancho, lo dibujado se estira un poquito a lo ancho) |
| **Medido** | en teléfono (390×844, claro y oscuro) y computadora: cabecera, fondo, ánimos y barra como la foto; «Ay ora jeje»; ánimos sin hacer nada; ⋮ con interruptores que funcionan (fondo y «visto» privado); + con sus cositas; trazo visto en vivo por el otro antes de soltarlo; lo que dibuja el otro aparece solo; «+ Espacio»; deshacer; etiquetas cute sin stickers viejitos; sticker arrastrado cae justo donde lo soltaste; tocar uno lo manda; moverlo; quitarlo en el botecito; el del otro aparece y no se mueve; mensajito del otro en menos de 2 s; emojis; y siguen pasando el detallito, Probar página, toques fantasma, la estela y los 237 sonidos. No probado en un iPhone ni un Android de verdad. Necesita el servidor **1.7.0** (`librito actualizar`) |

### Fase 32: celular a la medida, chat sin parpadeos, teclado con sonido

| | |
| --- | --- |
| **El celular, a la medida de la página** (`components/detallitos.js`) | al abrir una página de la colección, el celular toma la forma de la hoja de verdad (se mide ya cargada): las de tamaño fijo (p. ej. 1080×1350) se guardaban con la forma de la pantalla del editor y sobraban franjas rellenas; ahora la página llena el celular |
| **Sin parpadeos** (`components/chat.js`) | la burbuja ya no se rehace cuando cambia el «visto» o la reacción (se cambian en su lugar); tu mensajito que llega por el tiempo real antes que la respuesta de «mandar» se queda en la misma burbuja (antes se veía doble un instante); los stickers que pasan de «pegándose» a guardados no se vuelven a cargar; y el trazo en vivo de tu amorcito ya no titila |
| **Mandar, más bonito** | tu mensajito sale volando desde donde lo escribiste, con un rebotito y corazoncitos |
| **Sonidos de teclado** | letra, espacio y borrar (también con el teclado del teléfono), suavecitos; se apagan en ⋮ → «Sonidos del teclado» |
| **Stickers sin brincos** | al tocar o arrastrar un sticker se cierra el teclado, y la lista no se mueve sola mientras lo llevas |
| **Temas del chat** | en ⋮, con su «Muy pronto»: todavía no hace nada |
| **Tiempo real más fluido** | lo que dibujas sale cada 45 ms (antes 140, a cambio de usar más red) y lo que dibuja tu amorcito se va trazando suavecito en vez de a brincos; sólo se repinta el trazo que cambió |
| **Medido** | teléfono y computadora: celular con la forma de una hoja 1080×1350 y la página llenándolo; teclado con sus tres sonidos y apagable; mandar con vuelo y sin repetirse; ✓✓ sin rehacer la burbuja del GIF; «Temas» sin hacer nada; el teclado se cierra al arrastrar un sticker; y siguen pasando el chat, el detallito, Probar página y los 246 sonidos. No probado en un iPhone ni un Android de verdad |

### Fase 33: notificaciones push, menú lateral, Mis libritos y la cuenta del dueño

| | |
| --- | --- |
| **Notificaciones push** (`integraciones/avisos.js`, `sw.js`, `manifest.webmanifest`, `iconos/`) | avisos **aunque el editor esté cerrado**: cuando tu amorcito te escribe un mensajito, te manda una página o reacciona. Llegan con el **ícono de la app** (el gatito con su tulipán), la insignia de corazón en Android, el **sonido de notificaciones del teléfono** y vibración; tocar una abre el editor directo en Mensajitos o en Detallitos, y el ícono de la app muestra cuántas tienes sin ver. Si tienes el chat abierto, no te avisa (ya lo ves ahí) |
| **Dónde funcionan** | Android y compu (Chrome, Edge, Samsung Internet, Firefox) directo. **iPhone/iPad: iOS 16.4 o más nuevo**, con el editor en la pantalla de inicio (Safari → Compartir → «Agregar a inicio») y abierto desde ese ícono: así lo pide Apple. El sonido es el de notificaciones del teléfono (la web no puede poner un sonido propio) |
| **Prenderlas** | en el chat, ⋮ → Notificaciones → «Notificaciones push» (y «Probar notificación»). La primera vez el chat invita con un «Activar»; en iPhone sin instalar, explica cómo agregarlo a inicio. Se apagan igual, y al salir de tu cuenta ese teléfono deja de recibirlas |
| **Menú lateral** | Recursos quedó justo debajo de Bloques. «Páginas publicadas» salió del menú lateral y vive en el menú de los tres puntos (⋯), que ahora se ve también en la compu |
| **Mis libritos = copias de seguridad** (`storage/copia-total.js`) | sólo «Borradores y copias»: **Importar copia de seguridad** (la de todos tus datos o la de un solo librito) y **Hacer copia de seguridad de mis datos** (un .zip con todos tus borradores y sus fotos, sonidos, videos y dibujos). Al importarla vuelven los que no estén en este aparato; los que ya están no se tocan. «Librito nuevo» quedó sólo en «Crear librito» |
| **Medido** | el cifrado de los avisos sale idéntico al ejemplo de la RFC 8291 y la firma VAPID la valida una librería independiente; de punta a punta con un servicio de avisos de prueba: suscribirse, aviso de mensajito/página/reacción descifrado con la llave del teléfono, nada si tienes el chat abierto, «Probar», aparato vencido que se borra, salir de la cuenta. En el navegador: ayudante de fondo y manifiesto, prender/apagar en ⋮, la notificación mostrada con su ícono, insignia y sonido, y abrir el chat desde ella. Menú lateral, ⋯, Mis libritos, copia de todo y su importación (sin duplicar). No probado con los servicios reales de Google y Apple ni en un iPhone o Android de verdad |

### Fase 34: Mensajitos nuevo (lila, audios, stickers tuyos, editar) y el editor más cómodo

| | |
| --- | --- |
| **Como la foto** (`components/chat.js`, `styles/mensajitos.css`) | lila suavecito de vidrio con corazoncitos dibujados, letra redondita (Nunito), botones blancos esponjaditos. Arriba **sólo su foto (sin corazón) y su nombre**, con «Siempre juntos ∞»; ya no dice «Mensajitos». Los ánimos, videollamada y llamada siguen igual (todavía no hacen nada / «Ay ora jeje») |
| **Burbujas y animaciones** | las tuyas lila con rosita, las suyas de vidrio blanco; al mandar, la tuya sale volando desde la barra con una curvita, aterriza con un rebotito tipo gelatina, un brillo que la cruza y un halo lila; las suyas llegan flotando desde su lado con un giro chiquito; al eliminar, se encoge, se desenfoca y su lugar se cierra suavecito |
| **Mantener presionado** | un mensajito (o clic derecho en la compu) se hunde despacito y abre su menú con todo lo demás borroso y la burbuja nítida encima: reacciones a lo suyo, y **Editar**, **Copiar** y **Eliminar** lo tuyo. Un toque normal ya no abre nada |
| **Editado** | al editar sale arriba de la barra «Editando tu mensajito» y el botón se vuelve ✓; abajito de la burbuja (sin taparla) dice **«Editado · hora»**, también del lado de tu amorcito y al instante |
| **Mensajes de voz** (`components/chat-voz.js`) | tocar 🎤 graba (con su punto rojo, su tiempo y ondas en vivo; el bote lo tira, ➤ lo manda; hasta 4 minutos). Se guardan en WAV para que suenen en todos los teléfonos. La burbuja es chiquita: ▶ con ondas que se expanden mientras suena, sus 48 rayitas que se van llenando (tocarlas adelanta) y la velocidad **x1 → x1.5 → x2 → x3** (se recuerda) |
| **Stickers como WhatsApp** (`components/chat-sticker.js`) | el gatito abre sólo **Stickers** (los que TÚ haces) y **Explorar stickers** (GIPHY). «Crear» usa una foto tuya: la mueves y acercas con los dedos, eliges corazón, círculo, redondito o completa, con borde blanco, y se sube. Mantener uno: **Agregar a favoritos** (★, hasta arriba) o eliminarlo; los demás se acomodan solitos por lo que más usas, con deslizamiento suave. Se siguen arrastrando a cualquier parte del chat |
| **GIFs y emojis** | GIF abre **GIFs favoritos** y **Explorar GIFs** (mantener un GIF lo guarda en favoritos); el 🙂 abre **sólo emojis** |
| **Sonidos propios** (`assets/sonidos-mensajitos/`) | todos los del chat en su carpeta: mandar (más suave), llegar, teclado, grabar, audio listo, play, menú, editar, eliminar, crear sticker y favorito |
| **Probar sin flechas solas** (`components/prueba.js`, `runtime/rt-player.js`) | al probar ya no salen las flechas del librito ni la abejita pidiendo poner botones: sólo los botones que tú pusiste (se pasa deslizando). En el teléfono la página va **a pantalla completa y del tamaño justo** (sin el celular de mentira ni espacios de sobra); en la compu sigue el celular lindo |
| **Crear librito** | sin «Mi librito de siempre»: quedan Librito nuevo y Abrir archivo |
| **Toques limpios** | lo de «pasar el ratón» ya sólo existe donde hay ratón (en el teléfono se quedaba pegado al tocar) y la onda del toque siempre se quita |
| **Menú principal sin deslizar** | todo cabe en la pantalla (probado de 320×568 a 1280×860): los tamaños siguen al alto de la pantalla y lo que sobra se reparte parejito. **Mensajitos** es ahora una tarjeta más, de dos en dos con Detallitos, Mis libritos y Mi perfil; ya no sale el globito con «0» |
| **Medido** | teléfono, compu y modo oscuro: cabecera sin «Mensajitos» ni corazón; un toque no abre el menú y mantener sí (con Editar/Copiar/Eliminar sólo en lo tuyo); editar con «Editado» abajito de los dos lados; eliminar para los dos; pestañas de cada panel; crear un sticker con una foto, favorito hasta arriba y mandarlo; GIF a favoritos; grabar con un micrófono de prueba, mandarlo como WAV, escucharlo y las cuatro velocidades; animaciones de llegar y mandar. Probar sin flechas y a pantalla completa en el teléfono; el menú sin deslizar en 6 tamaños; y siguen pasando dibujar en vivo, stickers libres, notificaciones, Mis libritos, el detallito, Probar página y los 270 sonidos. **No probado en un iPhone ni un Android de verdad** (el micrófono fue uno de prueba de Chromium y GIPHY, uno de mentira) |

### Fase 35: editor ordenado y aparte del librito de Marissa

| | |
| --- | --- |
| **Audio, más sencillo** (`components/secciones/audio.js`) | va justo debajo de Vídeo y sólo tiene **Música** y **Botón de música**. «Elegir canción» abre tus canciones (sólo **.mp3 o .wav**, guardadas en el librito y ordenadas por nombre) o sube una; al elegirla pregunta **«Sólo en esta página»** o **«En todo el librito»**. Su volumen y quitarla. Se fueron los duplicados: efectos, pistas, biblioteca, música del editor (está en ⚙) y reproducción |
| **Pistas y efectos en la línea de tiempo** | la campanita (efectos de sonido) y la onda (añadir pista) viven ahí, con el menú de cada pista: escuchar, volumen, bucle, silenciar, duplicar, recortar y quitar |
| **Sin sonidos predeterminados** (`herramientas/catalogo.mjs`) | los sonidos sueltos de `assets/` ya no salen en el editor: sólo los que tú subes |
| **Proyecto aparte** | sin «Volver al librito» (ni en el menú principal, ni en Crear librito, ni la flecha de arriba, que ahora vuelve al menú) y sin nada compartido con el libro: ni sus fotos, ni sus páginas HTML, ni sus canciones, ni `assets/audio`, `assets/img` o `musica assets/`, ni las canciones de los estilos que venían de sus carpetas. **El libro no se tocó** (sus archivos siguen ahí) y desde el libro se sigue entrando al editor |
| **Sin duplicados** | «Interactivo» ya no repite Vídeo, HTML, Piezas ni Escena 3D (cada uno tiene su pestaña) |
| **Stickers sin trabas** (`components/chat.js`) | al levantar un sticker el panel se hace a un lado y **todo el chat** queda libre para soltarlo, desde el primer intento (antes la parte del panel lo rechazaba); ya pegado, el panel se cierra. Nada de la pantalla se desliza mientras lo llevas y la lista sólo se mueve sola si te quedas en su orilla. El panel se recorre con el dedo sin levantar stickers por accidente (se levantan al mantenerlos un poquito más) |
| **Eliminar avisa** (servidor 1.10.0) | lo eliminado deja **«Aquí se eliminó un mensajito, tal vez foto o algo más»** para los dos (también al volver a abrir el chat); a ti te avisa y a tu amorcito también (con notificación si no tiene el chat abierto) |
| **Audios en HD** (`components/chat-voz.js`) | WAV de **48 kHz** (antes 16), sin el volumen automático del navegador (que deformaba), sin retumbos, con un compresor suavecito y al volumen justo sin saturar |
| **Tiendita Cool** | la tarjeta de abajo (donde estaba Mi perfil, con tu foto y fechas) ahora es «Tiendita Cool»: por ahora dice «En construcción xd...». Tu perfil se abre desde tu nombre, arriba |
| **Medido** | teléfono, compu y modo oscuro: Audio con sólo sus dos partes y debajo de Vídeo; subir una .wav, «En todo el librito» y «Sólo en esta página»; el selector sin nada del libro; efectos y pistas en la línea de tiempo; menú sin «Volver al librito» y con la Tiendita; eliminar con su burbujita de los dos lados y al reabrir; deslizar el panel de stickers; pegar un sticker al primer intento donde estaba el panel; la pantalla sin correrse; audio en 48 kHz; y siguen pasando las pruebas de antes (chat, Probar, Mis libritos, notificaciones, detallito, 270 sonidos, servidor). **No probado en un iPhone ni un Android de verdad**, ni con tu voz real (el micrófono es uno de prueba) |

### Fase 36: Sonidos, Crear Detallito, los ánimos del chat y tu género

| | |
| --- | --- |
| **Sonidos** (`components/secciones/audio.js`) | cuatro partes: **Música de la página** (la canción de esta página o de todo el librito), **Tus músicas** (todas con su nombre: las que subes y las de la carpeta, para escucharlas y usarlas), **Música del editor** (la que suena mientras editas, sólo para ti: nunca toca la de las páginas) y **Botón de música** |
| **La carpeta `EditorDev/musica/`** | pega ahí tus .mp3 o .wav y salen solas en «Tus músicas» y en «Música del editor», sin tocar código (`herramientas/catalogo.mjs` las pone en `musicaEditor`; recién pegadas, el editor mira la carpeta). La música de siempre de los estilos volvió (`estilos/*/musica.txt`) |
| **Arreglos** | los vídeos del iPhone ya entran (iOS los prepara después de cerrar el selector: el editor los espera); con un sticker suelto abajo, tu mensajito nuevo sale al final y debajo del sticker (ya no arriba); los audios ya no se graban con el clic del botón (se calla y empieza un ratito después; también se recorta la orilla) |
| **Menú principal** (`components/menu-principal.js`) | «**Crear Detallito**» con su frase («Convierte sus momentos juntos en una página hecha por ti, llena de recuerdos.»), la tarjeta «Ir al editor», el corazón y el hilo rojo entre las fotos más finos y animados, y al tocar los días juntos sale «**Próximamente, en construcción**» con brillitos (y se va solo) |
| **Editor** | Animar y Efectos van primero en la barra de abajo (y ya no en el menú deslizable); cada botón de abajo dice qué es; con la línea de tiempo abierta, el imán y centrar pantalla se suben a la esquina para no tapar nada; en el ⋯, «**Enviar Detallito**» va primero y resaltado con un brillito |
| **Los ánimos del chat** (`components/chat-animos.js`) | **Happy** (cálido, un sol sin carita y florecitas que se mecen), **Sad** (nubes y lluvia suave), **Hot** (llamitas al entrar y luego una brisa que quema, luz cálida) y **Hormonal** (destello carmesí con pétalos y chispitas; luego brasas que suben por las orillas, ondas de calor, reflejos sedosos que pasan por la cabecera y la barra, pétalos de vez en cuando y corazoncitos que aparecen y se van). Tocas uno y se enciende; otra vez, y se apaga; al cambiar, lo anterior se va antes de que llegue lo nuevo. Todo va **detrás** de los mensajes y de los botones (no tapa ni atrapa toques) y sólo anima transform y opacity. Con «menos movimiento» sólo cambian los colores |
| **Hormonal y tu género** | cada mensajito se anima según el género de quien lo manda: **Mujer** → rosa pastel (salpica agüita, late y escurre con gotitas brillantes, sin estirarse); cualquier otro → carmesí (se estira, late como corazón acelerado y escurre con gotas y salpicaduras, con su brillo carmesí). Al mandar escurre; al llegarte, un pulso tibio y un corazoncito del color de quien lo mandó. Al apagarlo, se enfrían tantito y vuelven a ser los de siempre (sin emojis). Las gotitas se borran al terminar y nada cambia el tamaño, el orden ni el lugar de los mensajitos |
| **Tu género** (`components/perfil.js`, servidor 1.11.0) | en tu perfil: Hombre, Mujer, LGBTQ+ u Otro. Lo eliges tú y sólo tú lo cambias; nunca se adivina. Sólo «Mujer» es rosa pastel |
| **Medido** | teléfono, compu y modo oscuro: los cuatro ánimos (encender, apagar, cambiar sin restos), que no tapen ni atrapen toques, Hormonal con ella rosa y tú carmesí, mandar y recibir, el frío al apagar, los mensajitos sin moverse, el orden con un sticker abajo, Sonidos con una canción pegada en la carpeta, el menú sin deslizar (390×844, 360×640, 1280×860), «Próximamente», la barra de abajo y «Enviar Detallito»; y siguen pasando las pruebas de antes. **No probado en un iPhone ni un Android de verdad** (tampoco el vídeo del iPhone ni tu voz real: el micrófono es uno de prueba) |

### Fase 37: que no caliente el celular (rendimiento), Enojado y menús ordenados

| | |
| --- | --- |
| **Lo que calentaba** (medido) | el menú principal tenía 75 animaciones corriendo **también escondido** debajo del chat y de Detallitos; «Crear librito», escondido, animaba 33 barritas de música de sus miniaturas; cada burbuja del chat desenfocaba lo de atrás (al deslizar, un desenfoque por burbuja en cada cuadro); y los ánimos movían cosas detrás de la cabecera y la barra con desenfoque. Con el chat abierto el gasto bajó de **22,6 % a menos de 1 %** de procesador (en la máquina de pruebas) |
| **Sistema inteligente** (`components/rendimiento.js`) | **oculta** (segundo plano): todo lo animado se pausa y nada despierta al aparato (el chat, el latido, la copia de cada 5 min y la abejita esperan a que vuelvas); **reposo**: tras 15 s sin tocar, lo decorativo (menú, ánimos, abejita, lo que se mueve en la hoja, demos de los paneles) se queda quieto donde iba y sigue al tocar (nunca mientras reproduces la línea de tiempo o suena un vídeo); **tapado**: lo que queda debajo de una pantalla completa se pausa; **ahorro**: si el aparato sufre (muchos cuadros lentos, la presión del procesador, pila baja sin cargar, ahorro de datos o muy poca memoria) quita los desenfoques, deja quieto lo decorativo, las partículas a la mitad y lo animado en JS a 30 cuadros; se quita solo al recuperarse (mínimo 2 min). `unaVez()` evita correr lo mismo dos veces a la vez; `ambito()` suelta escuchas, relojes y URLs de un jalón; cada 30 s mira si la memoria o los nodos sólo crecen (y libera cachés). En la consola: `EditorDev.rendimiento.informe()` |
| **Audio** | el motor de audio del editor y el de las páginas se **duerme** con la página oculta o la música apagada (encendido sin sonar gasta pila, sobre todo en el iPhone) y despierta justo antes de sonar |
| **Red** | lo mismo pedido dos veces a la vez viaja una sola vez (cada quien recibe su copia); el servidor 1.12.0 **comprime** (gzip) lo que vale la pena, contesta «304, no cambió» con lo que ya tienes (ETag) y sigue reutilizando la conexión (HTTP/1.1) |
| **Carga sólo lo necesario** | los GIFs y stickers del chat y de GIPHY cargan cuando se ven (`loading="lazy"`); las miniaturas de páginas se ven quietas, como foto |
| **Enojado** (antes Hot) | tormenta oscura con brasas rojas: nubes de tormenta, algún relámpago suave, vapor que sube por las orillas y venitas de enojo; al entrar, un destello rojo y la tormenta se sacude tantito (los mensajes nunca se mueven). **Iconos nuevos y distintos**: sol (Happy), nube con lluvia (Sad), carita enojada (Enojado) y corazón con cuernitos (Hormonal); los cuatro caben a lo ancho del teléfono |
| **Menús ordenados, sin repetir** | riel: Texto, Imágenes, Vídeo, Sonidos · Stickers, GIFs, Elementos, Bloques, Recursos · Al tocar, Pasar página, Interactivo · Tema, HTML, 3D, Herramientas (Transiciones ya no se repite: está abajo). Barra de abajo: Animar, Efectos, Fondo, Transición, Tiempo (Música vive en Sonidos). ⋯: Enviar Detallito, Guardar, Ver el librito, Compartir, Exportar, Páginas publicadas, Ver como, Copias, Revisar recursos, Recorrido (sin Herramientas, y lo que ya se ve arriba en la compu no se repite). Configuración: Rendimiento, Interfaz, Audio, Animaciones, Interacción, Abejita, Otros. Chat: «+» = Dibujar, Crear sticker, Espacio (la nota de voz es el micrófono de al lado); ajustes = Notificaciones, Privacidad, En este aparato, Temas, copia y borrar |
| **Medido** | teléfono, compu y modo oscuro: menú tapado y quieto con el chat encima, miniaturas quietas, reposo y vuelta al tocar, página oculta sin animaciones ni relojes, `unaVez`, un solo pedido para dos iguales, sin desenfoques en ahorro, gzip y 304 en el servidor, Enojado e iconos, el riel, la barra, el ⋯ y siguen pasando las pruebas de antes. **No probado en un iPhone ni un Android de verdad**: la temperatura y la pila reales hay que sentirlas en tus aparatos |

### Fase 38: editor reorganizado, modo profesional, Cositas Juntitos, mesecitos y ubicación

| | |
| --- | --- |
| **El riel, siempre a la vista** (`app.js`, `components/lateral.js`) | de arriba hacia abajo: **Pasar página, Bloques, Recursos, Elementos, Texto, Músicas** (antes «Sonidos»), **Imágenes, Videos**; luego Adornar (Stickers, GIFs), Tocar (Al tocar, Interactivo) y Avanzado (Temas, HTML, 3D, Herramientas). En el teléfono ya no hay pestañita: el riel se queda a la izquierda y al tocar una herramienta sale su panel de detrás. Animar, Efectos y Transición viven en la barra de abajo (no se repiten) |
| **Temas que sí funcionan** (`components/paneles.js`) | tocar un tema lo aplica a todo el librito: el fondo de cada página (liso o degradado), los textos y adornos que usaban sus colores; lo que pintaste de otro color se respeta. Cambiar Fondo/Texto/Acento o las letras también se aplica al momento. Todo se deshace de un jalón |
| **Mantener presionado = su menú** (`canvas/lienzo.js`) | Bloquear/Desbloquear, Ocultar/Mostrar, Traer al frente, Enviar atrás, Enviar al fondo, Alinear…, Animar al tocar, Añadir sonido, Añadir interacción y **Luz y color sólo donde tiene sentido** (fotos, vídeos, formas…, nunca en un texto). Ya no abre la luz directo. Lo oculto no se borra: «Mostrar lo oculto» en el menú de la hoja. La barra de lo elegido ya no repite nada de esto |
| **Modo profesional** (`components/modo-pro.js`) | «Tiempo» lleva con una transición suave a una pantalla aparte (noche de ciruela con acentos pastel): vista previa arriba, transporte y pistas (página, música, audios y una por elemento) y abajo las herramientas según lo elegido: **nada** → Texto, Imagen, Video, Música, Sonido, Sticker, Efectos, Transición (lo nuevo aparece en el cabezal); **un clip** → Dividir, Empieza/Termina aquí, Correr (±0,1 s / ±1 s), Animación, Efectos, Luz y color, Fotograma, Capa, Ocultar, Bloquear, Duplicar, Borrar; **un audio** → Volumen, Silenciar, Bucle, Empieza/Termina aquí, Correr, Duplicar, Quitar. Reproducir suena con la música. ⋯ guarda imán, bucle, música, marcador y zoom. «‹ Editor» (o Atrás/Esc) vuelve; todo queda en la página |
| **Página principal** | sin desplazamiento de 320×568 a 1366×768 (medido en 9 tamaños), sin nombres cortados. Tocar los días juntos abre **Cositas Juntitos**; el día que cumplen un mes más, una cintita lo dice y abre sus Mesecitos |
| **Cositas Juntitos** (`components/juntitos.js`, `styles/juntitos.css`) | «Cositas Juntitos» · «Selecciona qué hacer con tu pareja o amiga/o». **Te extraño** y **Decir te amo** le llegan (con notificación); **caca, pis, agua y palabrotas** cuentan (hoy y en total); **chismes, enojos y colapsos** se escriben (privados salvo que los compartas); **¿Hoy me duché?** es sí/no con racha. Mantener presionada una tarjeta: compartir ese contador o quitar el último. Barra de abajo: Cositas, Mesecitos, Mapa, Diario. La página se desliza; la barra siempre a la mano |
| **Mesecitos** | con la fecha de novios se calcula cada mes cumplido (el 31 + 1 mes = el último día del mes siguiente). Cada mes tiene **una sola** página (título, carta, hasta 6 fotos y color), la hace quien llegue primero, a la otra persona le llega el aviso y se reabre cuando quieran, como una cartita con sello |
| **Ubicación compartida** (`components/ubicacion.js`) | la de verdad (GPS/servicios del aparato), **sólo si tú tocas «Compartir mi ubicación»**; «Dejar de compartir» la apaga y la borra del servidor. Mapa (Leaflet + OpenStreetMap, se carga sólo al abrirlo) con la foto de cada quien, desde cuándo está en ese lugar y cuándo se actualizó; avisa si alguien no comparte o no hay conexión. Cuida la pila: poca exigencia, sólo con la app a la vista, manda si te moviste 25 m o cada 2 min. **Lugares** (hasta 10): nombre, radio de 50 m a 2 km, a quién avisar y avisos encendidos/apagados; el servidor detecta entrar/salir (con margen para el GPS) y manda la notificación |
| **Lo que falta para la ubicación en segundo plano** | la web **no puede** seguirte con la app cerrada o en segundo plano: los avisos de lugares funcionan mientras la app está abierta en el aparato de quien se mueve. Para que funcionen siempre hace falta la **app nativa** (Capacitor/Android/iOS) con ubicación en segundo plano (Android: permiso `ACCESS_BACKGROUND_LOCATION` y `GeofencingClient`; iOS: «Siempre» y `CLLocationManager` con regiones) que mande la posición al mismo `PUT /api/ubicacion`; el servidor ya está listo |
| **Medido** | teléfono, compu y modo oscuro: el riel y sus nombres sin cortar, temas aplicados y deshechos, el menú de mantener (texto sin luz), bloquear que no se mueve, capas en orden real, ocultar y mostrar, el modo profesional (transición, herramientas sin cortar, añadir en el cabezal, correr 0,1 s, reproducir, volver), las 10 cositas con sus datos y su privacidad, el mesecito sin duplicados, la ubicación con permiso, el lugar y dejar de compartir, y siguen pasando las pruebas de antes. **No probado en un iPhone ni un Android de verdad**, ni las notificaciones de lugares en la calle |

### Fase 39: línea de tiempo como CapCut, idiomas, editor más finito y arreglos

| | |
| --- | --- |
| **La abejita ya no congela** (`mascota/abeja.js`) | con el aparato en ahorro, esperar «a que toques algo» se volvía un bucle sin fin que dejaba la pantalla en blanco (aun al recargar). Ahora descansa con reloj; medido: la página sigue a ~60 cuadros/s con la abejita en ahorro. |
| **Tocar otra vez cierra** (`components/ui.js`, `app.js`, `components/modo-pro.js`) | menús ⋯, popovers, pestañas del riel y las del modo profesional: el segundo toque cierra (antes se volvían a abrir). |
| **Menú principal sin desplazarse de verdad** (`components/menu-principal.js`) | usa el alto que de verdad se ve (`visualViewport`, sin la barra del navegador) y, si no cabe, todo se acomoda un poquito más chico. Medido en 320×480, 360×640, 390×664 y 390×844. Las fotitos llevan sólo la **inicial** y el corazoncito. |
| **Más finito** (`styles/editor.css`) | en el teléfono: barra de arriba, riel, cajón, barra de abajo y el globito de la abejita más chicos, para que se vea más la página. |
| **Sonido de girar constante** (`audio/sonidos-editor.js`) | suena todo el giro (más agudo cuanto más rápido), baja a un murmullo si el dedo se queda quieto y se apaga al soltar. |
| **Línea de tiempo como CapCut** (`components/modo-pro.js`, `timeline/linea.js`) | negra; arriba ✕ · la página (para cambiar de página) · ⋯ · **Probar**. La fila del reproductor: reloj · ▶ · deshacer/rehacer. **Cabezal blanco fijo al centro**: se desplaza la línea (desplazar = ir en el tiempo; al reproducir, la línea corre debajo). La página es el **clip principal con sus cuadritos**, con la anterior y la siguiente asomándose, el **cuadrito de transición** entre ellas (tócalo y elige) y el **+** para otra página. Clips de colores con su nombre dentro, **«Añadir audio»** y herramientas con su nombre abajo. |
| **Cortar página** | corta la página en el cabezal: lo de antes se queda (y pasa sola a la segunda en ese instante), lo de después pasa a una página nueva con sus tiempos corridos (también audios y marcadores). Se deshace de un toque. |
| **Pestañas finitas en la línea** | Bloques, Recursos, Elementos, Texto, Música, Imágenes, Videos, Stickers, Efectos y Sonido abren un panel finito encima de las pistas (la vista previa se sigue viendo). |
| **Vídeos al reproducir** | los vídeos de la hoja se reproducen con la línea, a su hora y desde su punto; en pausa muestran ese cuadro. |
| **Idiomas** (`config/preferencias.js`, `mascota/dialogos.js`) | Configuración → **Idioma**: **Latinoamérica** (de fábrica), **México** y **Dev** (el de antes). Fuera de Dev no salen los textos que dicen dónde añadir cada cosa ni los consejos automáticos; en Dev sí, con las frases de `dialogos.txt`. **«Habilitar lenguaje poquitito explícito»**: la abejita habla más suelta («wey», «qué onda», «no manches»…). |
| **Mapa en satélite** (`components/juntitos.js`) | satélite con calles y nombres encima (o mapa de calles, se recuerda), botón para ver a los dos, un hilito entre ustedes y **a cuánto están**; pines con su latido (se calma en ahorro). |
| **Medido** | `ed39` (34 comprobaciones, teléfono y compu), `jt39` (mapa), y de nuevo `ed38`, `rend37`, `menu36`, `chat36`, `editor36`, `libritos33`, `fantasma28`, `probar28`, `sonidos24` y `verificar`: todo en verde. **No probado en aparatos de verdad** (sólo Chromium con pantalla de teléfono). |

### Fase 40: My Love Pages, LovEdit, Dibujar Juntos y un servidor que se muda de teléfono

| | |
| --- | --- |
| **Nombres** | la app ahora se llama **My Love Pages** (título, ícono en la pantalla de inicio, menú principal y Configuración); la línea de tiempo se llama **LovEdit** (con su nombre arriba). Su servidor sigue siendo M.YNTHN. |
| **Dibujar Juntos** (`components/dibujo-juntos.js`) | en Cositas Juntitos, en lugar de Diario: una hoja de los dos **en tiempo real** (ves crecer el trazo de tu amorcito, con su lápiz y su nombre). 8 pinceles (lápiz, pluma, marcador, acuarela, neón, brillitos, corazones, borrador), colores, grosor, deshacer, varias hojas con nombre y fondo (papel, cuadritos, rayitas, rosita, noche), guardar o compartir como imagen. Cada pincel **suena** mientras lo mueves. **Lápiz virtual**: con el dedo, la punta queda arriba del dedo (se ve el lápiz y una guía), así el dedo no tapa lo que dibujas. |
| **Cositas Juntitos más vivo** (`components/juntitos.js`, `styles/juntitos.css`) | la barra de abajo con una pastillita que se desliza, páginas que entran desde el lado de su pestaña, tarjetitas que aparecen una tras otra, título con brillo; todo se calma en ahorro o reposo. **Cada pestaña con lo suyo arriba**: Cositas → **Notas** (lo que era Diario: tus chismes, enojos y colapsos y lo que te compartieron; también manteniendo presionada su tarjetita), Mesecitos → cuánto falta para el siguiente. |
| **Medido** | `jt40` (Cositas, Notas, Mesecitos, mapa y Dibujar Juntos con dos cuentas: lo que dibuja una le llega a la otra, el lápiz virtual queda 64 px arriba del dedo, el sonido suena, su lápiz y «… está dibujando» en vivo, deshacer, hojas nuevas), en teléfono y compu; y de nuevo `ed39`, `ed38`, `rend37`, `menu36`, `chat36`, `libritos33`, `fantasma28`, `probar28`, `sonidos24`, `verificar`. **No probado en aparatos de verdad.** |

### Fase 41: LovEdit de corrido, páginas profesionales, una abejita que revisa y bloques pro

| | |
| --- | --- |
| **LovEdit de corrido, como CapCut** (`timeline/linea.js`) | ya no hay que tocar las páginas para editarlas: la pista principal trae **todas las páginas seguidas** (cada una es un clip con su nombre; la de ahora, con aro blanco) y el **cuadrito de transición** entre cada una. Al desplazar la línea, la página cambia **sola** al cruzar a la siguiente y la transición se ve **en vivo** en la vista previa; al reproducir, pasa de una página a otra con su transición. El reloj cuenta el tiempo de todo el librito. Las pistas de la página de ahora se ven en su lugar dentro del tiempo total. Al elegir una transición, se reproduce desde un poquito antes para verla. |
| **La pestañita** (`components/modo-pro.js`) | en el teléfono, en LovEdit: una pestañita a la izquierda; tócala o deslízala a la derecha y sale el menú (Bloques, Recursos, Elementos…) **por un lado, encima de las pistas**: la página de arriba se sigue viendo entera. Tocarla otra vez lo cierra. En la compu, «Bloques» y lo demás están en la barra de abajo de LovEdit. **LovEdit va primero** en la barra de abajo del editor. |
| **Páginas profesionales con tu enlace** (`components/myn.js`, `integraciones/servidor.js`) | al publicar: **tu enlace** (`…/publicaciones/<el-que-tú-quieras>/`) con aviso al momento de si está libre (y una sugerencia si ya es de otra página), una descripción **para compartir** y la **tarjeta** que sale al mandar el enlace por WhatsApp o redes (1200×630, con la portadita). Al terminar: el enlace, un **código QR** y **enlace a cada página** (`#2` abre directo en la página 2). El librito publicado trae su título, descripción e imagen para compartir (`og:`/`twitter:`). |
| **La abejita revisa tu librito** (`mascota/revisor.js`, `components/ayuda.js`) | «Revisa mi librito» (en su globito y en Configuración → Abejita): saca su **lupa**, mira cada página y te dice qué **se ve un poco mal** (algo que se sale de la hoja, letra muy chiquita, texto del mismo color que lo de atrás, página vacía, sin cómo pasar de página, un botón cuyo enlace está vacío o que muestra algo que ya no existe), qué **se puede mejorar** (textos encimados, foto borrosa o estirada, casi centrado, texto larguísimo, falta poner una foto, botón de música sin canción) e **ideas** (muchas letras distintas, muchas transiciones, sin música, enlaces de ejemplo). **«Enséñamelos»** va a cada cosa y la elige; **«Arréglalo»** la arregla de un toque cuando se puede. A ratos, sola, te avisa «Psst…» si algo de la página que ves se ve mal (una vez cada cosa). |
| **Nunca tapa** (`mascota/abeja.js`, `canvas/lienzo.js`) | ella y su globito buscan un hueco libre (sin tapar la hoja, la línea de tiempo ni lo abierto). Si no hay (teléfono), el globito se pone abajo, a lo ancho, con ella adentro, y **la hoja se hace a un ladito hacia arriba** para que tu página siempre se vea entera. |
| **Más viva y más chistosa** (`mascota/abeja.js`, `mascota/dialogos.js`) | ojitos que siguen tu dedo y parpadean, antenitas que se mueven, bailecito al guardar y publicar, se asoma a mirar; muchas frases nuevas (Latinoamérica, México y poquitito explícito) y comentarios según la hora, cuánto llevas editando, cuántas páginas y si hay música. |
| **Bloques profesionales** (`components/secciones/bloques.js`) | ahora en grupos (Para empezar, Nuestra historia, Fotos y vídeo, Para tocar, Para terminar) y 11 nuevos: **Portada pro** (banda de color, título enorme, Empezar y Música), **Separador**, **Nuestra historia** (línea del tiempo con fechas), **Nuestros números**, **Nuestra canción** (disco y «Escuchar»), **Mural de fotos**, **Sorpresa** (un mensaje escondido que sale al tocar «Ábrelo»), **Preguntas** (tocas cada pregunta y aparece su respuesta), **¿Sí o no?** (el «No» brinca cuando lo tocas), **Enlaces** (tu foto y botones a tu playlist, chat o lugar) y **Final** (volver a empezar). Todos con las letras y colores de tu librito, y cada botón hace algo de verdad. |
| **Medido** | `ed41` (LovEdit de corrido, pestañita, revisión de la abejita sin tapar, Enséñamelos/Arréglalo, los 21 bloques, preguntas que se abren en el librito), `pub41` (enlace propio libre/ocupado, sugerencia, tarjeta, `#2`), en teléfono y compu; y de nuevo `ed39`, `ed38`, `jt40`, `rend37`, `menu36`, `chat36`, `editor36`, `libritos33`, `fantasma28`, `probar28`, `sonidos24`, `srv40`, `srv38` y `verificar`. **No probado en aparatos de verdad** (sólo Chromium con pantalla de teléfono y de compu). |

### Fase 42: vuelve la pestañita, una abejita mucho más ligera y animaciones nuevas

| | |
| --- | --- |
| **Vuelve la pestañita de la izquierda** (`components/lateral.js`, `app.js`) | en el editor de páginas, pegadita al riel: **tócala** y sale el cajón con lo último que usaste ahí (o Bloques); **jálala** y el cajón sale **siguiendo tu dedo** (al soltar pasada la mitad, se abre). Ella viaja en la orilla del cajón y sus rayitas se vuelven «‹»: otro toque lo cierra. La hoja le deja su lugar (nunca queda debajo de ella). En la compu pliega y despliega el panel. Saluda con un brinquito al abrir el editor. El riel sigue a la vista. |
| **La abejita, por capas** (`mascota/abeja.js`) | alitas, antenas, patitas y ojitos van cada uno en su capa y se anima la capa entera (lo mueve la tarjeta de video). Las alitas ahora salen **parejitas desde los hombros** (antes salían chuecas, una abajo y otra arriba) y las antenitas se mueven como espejo. Parpadea de vez en cuando (a veces dos seguiditos) y los ojitos te siguen moviendo sólo su capita. |
| **Optimizaciones medidas** (`perf42`, Chromium) | **editor quieto con la abejita**: de ~60 recálculos por segundo y 150–300 ms de trabajo por segundo a **~2 y 9–15 ms** (el parpadeo y las antenas animados por dentro del dibujo eran los culpables). **Panel de Elementos abierto** (compu): de ~300 a ~6 ms/s. **Al mover el dedo**: de ~78 rediseños por segundo a ~5, y ~35 % menos trabajo. Todo se ve igual o mejor: nada se quitó. |
| **Miniaturas quietas** (`assets/miniaturas.js`) | los SVG animados (Brillo, Estrella brillante, Mariposa) hacían que el navegador recalculara toda la pantalla en cada cuadro mientras estaban en una lista. Ahora en Elementos y Recursos se ven quietos (en un cuadrito bonito de su animación) y **se mueven al pasarles el ratón**; en la hoja y en el librito se mueven siempre. |
| **Animaciones nuevas** (`canvas/lienzo.js`) | al cambiar de página, la nueva **entra deslizándose desde su lado** (la siguiente por la derecha, la anterior por la izquierda). Lo que añades (un texto, un adorno, un bloque entero) **aparece con un «pop»** suavecito, una pieza tras otra. Nada de esto en LovEdit (tiene sus transiciones) ni con «sin movimiento». |
| **Medido** | `ed42` (pestañita: tocar, jalar siguiendo el dedo, cerrar, sin tapar; capas de la abejita; rendimiento quieto y moviendo el dedo; miniaturas quietas y vivas al pasar el ratón; las animaciones nuevas), en teléfono y compu; y de nuevo las pruebas de antes. **No probado en aparatos de verdad** (sólo Chromium con pantalla de teléfono y de compu). |

### Fase 43: LovEdit con todas sus herramientas, Nuestros días con el mapa primero y una abejita con personalidad

| | |
| --- | --- |
| **LovEdit sin pestañita** (`components/modo-pro.js`) | la pestañita de la izquierda se fue. **«Menú»** (primero abajo) o **deslizar desde la orilla izquierda** (sigue al dedo) abren el menú con **todas las herramientas** en fichas grandes (Bloques, Recursos, Elementos, Texto, Imágenes, Videos, Músicas, Stickers, GIFs, **Estilo**, Temas, Animar, Efectos, Transiciones, Al tocar, Interactivo, Pasar página, **HTML**, 3D, Páginas, Herramientas), sin repetir; arriba, sus pastillitas para saltar de una a otra. Sale **encima de las pistas** (la página se sigue viendo), con letras de tamaño normal, y cerrado queda escondido del todo. Al añadir algo se guarda solo (como CapCut). |
| **La página arriba, como CapCut** (`styles/editor.css`) | la pista de las páginas (la portada y las demás) va **hasta arriba** y lo demás abajo; al bajar por las pistas, la regla y las páginas se quedan a la vista. |
| **Centrar** | botón en la fila del reproductor: la página vuelve al centro de la vista, entera. |
| **Más para editar abajo** | sin nada elegido: Menú, Cortar página, Transición, **Estilo**, Texto, Bloques, Elementos, Música, Imágenes, Stickers, Efectos, Al tocar, **HTML**, Sonido. Con algo elegido: **Editar texto**, **Cambiar foto**, Dividir, Empieza/Termina aquí, Correr, **Acción** (pasar, volver, ir a la portada o a una página, mostrar algo escondido, esconder algo, abrir un enlace, música, sonido al tocarlo), **Al tocar** (una animación al tocarlo —saltito, latido, una vuelta, gelatina, sacudirse, ¡tadá!, brillo, corazoncitos— y/o una reacción mientras lo presionan), Animación, Efectos, **Color**, **Opacidad**, **Centrar**, Luz y color, Fotograma, Capa, Ocultar, Bloquear, Duplicar, Borrar. |
| **Cortar sin límite** (`timeline/linea.js`) | «Cortar página» se puede usar las veces que quieras (la página que sale de un corte se vuelve a cortar); cada corte es una página nueva. |
| **Las páginas con botones esperan** (`runtime/rt-base.js`, `rt-player.js`) | si una página tiene un botón (o algo que pasa, vuelve o lleva a otra página al tocarlo), en el librito **no pasa sola con el tiempo**: espera el toque. En LovEdit, al reproducir, se detiene ahí (y la línea dice «con su botón»). |
| **Estilo de la página** (`components/secciones/estilo.js`) | nueva sección (en el menú de la izquierda, en LovEdit y en Temas): colores de fondo en un toque, degradados (Rosita, Atardecer, Lavanda, Cielo, Menta, Durazno, Algodón, Noche), estilo de hoja, foto de fondo, «este fondo en todas las páginas» y el tema de la hoja. |
| **Diálogos de la abejita** (`mascota/abeja.js`) | **uno a la vez**: lo que dice por su cuenta espera a que termines de leer lo anterior. En LovEdit, el globito es **delgadito** y se pone entre la vista y las pistas (la página se acomoda arriba): nunca tapa la página ni las pistas. Con **un sonidito por palabra** mientras escribe. |
| **Más lista** (`mascota/revisor.js`) | encimar es normal (un texto sobre una forma, adornos sobre una foto, las piezas de un bloque): sólo avisa cuando estorba — dos textos que se leen a la vez uno sobre otro, o un texto que quedó **debajo de una foto** (se arregla trayéndolo al frente). Nuevo: algo que aparece cuando la página ya se fue, textos de ejemplo que se quedaron («Escribe aquí…»), botones muy chiquitos para el dedo, textos pegados a la orilla, páginas con demasiadas cosas. Lo nuevo ya no nace pegado a la orilla. |
| **Con personalidad** (`mascota/opina.js`, `components/ayuda.js`) | llega sola un ratito después de abrir el editor (si la mandas a volar, vuelve una vez mucho después; la segunda, ya no) y platica cada cierto tiempo. **Opina de lo que de verdad hay en tu página**: el color del fondo, las fotos, lo que dicen los textos («te amo», un cumpleaños, un aniversario, un perdón, la distancia, un gracias), si se mueve o está quietecita, la letra a mano, la música. Reacciona con su carácter a lo que haces (una foto, un texto, borrar, deshacer, una página nueva). |
| **Canciones de siempre** (`components/secciones/audio.js`, `musica/LÉEME.md`) | en Músicas, aparte de las que subes: las que pones en **`EditorDev/musica/`** de tu GitHub (Add file → Upload files). La acción de GitHub las agrega al catálogo; mientras tanto, el editor publicado le pregunta directo a GitHub qué hay. |
| **Nuestros días, con el mapa primero** (`components/juntitos.js`, `styles/juntitos.css`) | al entrar sale **el mapa** de fondo y una **hojita que se desliza de abajo hacia arriba** con **botones cuadrados**: Cositas Juntitos, Mesecitos y Dibujar Juntos; debajo, **Más cositas**: **Nuestra casita** y **Promesa** (en construcción); y al subirla, dónde están, sus lugares y lo último. Cada botón abre **su pestañita** (con «atrás» vuelves al mapa). |
| **Medido** | `ed43` (todo lo de arriba: menú, orilla, centrar, herramientas, acción y animación al tocar, cortes, páginas que esperan, globito delgado y en fila, sonido por palabra, revisión y opiniones, canciones de siempre) y `jt43` (Nuestros días nuevo con dos cuentas), en teléfono y compu; y de nuevo las pruebas de antes. **No probado en aparatos de verdad** (sólo Chromium con pantalla de teléfono y de compu). |

### Fase 44: llamadas y videollamadas (con efectos y el teletransporte de Goku) y un cajón que no estorba

> **Desde la Fase 45 ya no hay llamadas ni videollamadas**: en su lugar está la **cámara** de Mensajitos (con los mismos filtros y el teletransporte), que toma fotos y las manda por el chat. Lo de abajo queda como historia.

| | |
| --- | --- |
| **El cajón de la izquierda, escondido** (`components/lateral.js`, `index.html`, `styles/editor.css`) | en el teléfono y la tableta, el riel y su panel son **un solo cajón totalmente escondido**: sólo se ve la pestañita en la orilla. Al abrirla (tocarla o jalarla) el cajón **sale del editor** con el riel y sus herramientas; es **más estrecho** (deja ver un buen pedazo de la página) y el velo apenas oscurece. Al cerrarlo se esconde todo menos la pestañita. En la compu, el riel sigue fijo. |
| **Llamadas y videollamadas** (`llamadas/llamada.js`, `styles/llamada.css`) | en Mensajitos, **📞** y **🎥** (arriba) llaman de verdad. A tu amorcito le suena en la app (melodía de marimba y vibración; con **Rechazar**, **Contestar** y, en video, **Contestar sin cámara**) o, con la app cerrada, con una **notificación que se queda** hasta que la toque. La voz y el video van **directo de teléfono a teléfono** (WebRTC, cifrado): el servidor sólo los presenta. Buena calidad: hasta **720p a 30 cuadros** (2.5 Mbps) y **voz HD** (cancelación de eco, supresión de ruido y volumen automático); **H.264 primero** (lo hace el chip del teléfono: menos calor). |
| **En la llamada** | su video grande y el tuyo chiquito (**arrástralo a cualquier esquina**; tócalo para cambiar quién se ve grande), el tiempo, **silenciar** (a tu amorcito le sale 🔇), **cámara** (apagarla la apaga de verdad; prenderla en una llamada de voz la vuelve videollamada sin volver a llamar), **voltear la cámara**, **✨ efectos** y **colgar**. Tocar la pantalla esconde o enseña los botones; **⌄** la hace chiquita para seguir en el chat. Si cambias de red (wifi → datos) se reconecta sola; la pantalla no se apaga. Llamada perdida, rechazada («No puede contestar ahorita»), «No contestó» y «Se cortó» se dicen claro; si se llaman los dos a la vez, se contesta la del otro. |
| **✨ Efectos de cámara** (`llamadas/efectos.js`) | **los del teléfono**, si el navegador los presta (fondo borroso, encuadre automático, luz, mirada a la cámara): se detectan solos y se prenden ahí. **Ojo, con toda honestidad**: los «Efectos de videollamada» de Samsung (suavizar, fondo, luz) el teléfono **sólo se los da a las apps que Samsung eligió** (WhatsApp, Meet, Zoom…), no a una página web; ninguna página puede pedírselos. Por eso van **los nuestros**, hechos en el propio teléfono con MediaPipe (nada de tu cámara sale a otro lado; se descarga la primera vez): **Suavizar** (la piel de la cara más tersita, sin tocar ojos ni boca, y luz cálida), **Fondo borroso** (tú nítido, lo de atrás desenfocado) y **Teletransporte**. Tu amorcito ve los efectos. Si el teléfono va lento, baja sola la resolución. |
| **El teletransporte de Goku** (`llamadas/gesto.js`, `llamadas/efectos.js`) | con «Teletransporte» prendido: **el índice y el medio juntitos en tu frente 3 segundos** (perdona parpadeos de la detección; la «V», tres dedos o la mano en la barbilla no cuentan). Mientras, se junta energía en tus dedos (lucecita, chispitas y un aura azul) y tu cuadrito se va llenando. Luego **¡fiuuu!**: brillas, te estiras en una rayita de luz con rayas de velocidad y un destello, y **desapareces 5 segundos**: donde estabas se ve **el fondo, de tu tamaño** (se va aprendiendo lo que hay detrás de ti; lo que nunca se vio se rellena con los colores de alrededor — tip: muévete un poquito antes). Después **vuelves** con otro destello. Tu amorcito lo ve igualito y oye el «fiuuu». También hay «Probar ahora». |
| **Medido** | `srv44` (señalización: llamar, varios aparatos, cruzadas, rechazar, perdidas, historial, TURN), `gesto44` (el gesto con puntos inventados: dedos en la frente sí; «V», tres dedos, barbilla, a un lado no; cabeza ladeada sí; los 3 segundos), `llamada44` (**dos navegadores llamándose** con cámara y micrófono de prueba: videollamada, silenciar, cámara, efectos, teletransporte, chiquita, colgar, voz, rechazar, perdida, voz → video), `efectos44` (con un video de una persona de verdad: ve la cara, la separa del fondo, la hace desaparecer 5 s y vuelve) y `ed44` (el cajón); y de nuevo las pruebas de antes. **No probado en teléfonos de verdad**: ni la calidad real, ni el calor, ni el gesto con una mano de verdad frente a la cámara, ni llamadas entre redes distintas (en algunos datos móviles hace falta un servidor TURN: panel → Ajustes → Llamadas). |

### Fase 45: corrección integral — cámara en lugar de llamadas, editor estable, dibujo delgado y mucho menos trabajo para el teléfono

| | |
| --- | --- |
| **Proyectos nuevos en blanco** (`templates/plantillas.js`, `components/inicio.js`, `app.js`, `core/modelo.js`) | un proyecto nuevo empieza en **modo clásico, fondo blanco y sin nada encima** (sólo el control de música de siempre): es la portada «Clásica», la primera y la elegida. Las demás portadas siguen ahí («Con corazón», «Revista»…). Del editor se quitaron los textos que decían «Marissa» (al importar, en el selector, en las portadas); nada más cambió. |
| **Las páginas se acomodan al aparato de cada quien** (`runtime/rt-render.js`, `runtime/rt-player.js`) | cada quien ve la página a la medida de su pantalla: si la forma de su pantalla se parece a la de la página, la hoja **crece hasta llenarla** (en vez de quedarse chiquita con bordes); si no (un teléfono acostado, una compu), se ve **centrada y completa**, sin cortarse. Las cosas de la página conservan dónde las pusiste (se anclan a su orilla o al centro). En teléfono acostado sale el aviso de girarlo. |
| **La pestañita del costado** (`styles/editor.css`) | blanca y rosa pastel, **delgada y limpia**, sin brillos ni colores fuertes; el cajón y su panel, blancos. Al «Probar» o en LovEdit ya no desaparece un segundo y medio al volver. |
| **LovEdit → «Limpiar página»** (`components/modo-pro.js`, `components/acciones.js`) | junto a «Cortar página»: **quita todos los elementos de la página elegida** (y sus audios) y nada de las otras páginas ni del proyecto; deja la música. Pregunta antes y se deshace con un solo «Deshacer». |
| **📷 Cámara en Mensajitos** (`camara/camara.js`, `camara/efectos.js`, `camara/gesto.js`, `styles/camara.css`) | **se quitaron las llamadas y videollamadas** (📞 y 🎥, su pantalla, su sonido y lo del servidor). En su lugar, arriba del chat y en «Cositas», la **cámara**: pide permiso la primera vez (y si dices que no, explica cómo darlo), usa la cámara de verdad (hasta 1080p), **voltear** (frontal/trasera), **linterna** si el teléfono la tiene, **cuenta de 3 segundos** y los **filtros de la videollamada**: Natural, **Suavizar**, **Fondo borroso** y **Teletransporte** (el de Goku, con su «Probar ahora»). Tomas la foto (con su clic), la ves, y eliges **Repetir**, **Guardar** o **Mandar a tu amorcito**: sale en el chat como foto (tócala para verla grande) y le llega «📷 Te mandó una foto». Lo demás del chat sigue igual. |
| **El editor ya no se queda invisible al volver** (`components/rendimiento.js`, `styles/editor.css`) | la causa: cuando el teléfono llevaba 15 s sin que lo tocaras (o en ahorro de batería) se pausaban **todas** las animaciones, también las de entrada; al volver del editor, el menú y sus botones se quedaban congelados en su primer cuadro (invisibles). Ahora sólo se pausan las animaciones que se repiten para siempre (los adornos), y volver/cambiar de pantalla cuenta como «estás usando el teléfono». También se arregló que con «Ahorro de datos» o poca memoria la app no arrancaba. |
| **Dibujar sin tapar** (`canvas/herramientas.js`, `styles/editor.css`) | al dibujar, en vez del panel grande que tapaba casi media página, sale una **tira delgadita abajo** (en la compu, donde va la barra de arriba) con lápiz/marcador/goma, colores, grosor, **Encima / Detrás** del contenido y «Listo»; entra con una animación suavecita. Lo dibujado ya no tapa los botones ni las cosas de la página. |
| **Crear detallito** (`components/inicio.js`) | se llama **«Crear detallito»** (antes «Crear librito»); cada campo con su etiqueta, el botón siempre a la vista, Enter crea, y un doble toque ya no crea dos. |
| **Nuestros días juntos** (`components/juntitos.js`, `styles/juntitos.css`) | arriba, **ustedes dos** (sus fotos, cuántos días llevan y lo que viene), luego los cuadritos de siempre y abajo atajos a lo que viene pronto; más blanco y limpio, menos «hecho por computadora». El mapa de calles es ahora de Esri (el de antes empezó a pedir llave). |
| **Rendimiento** (`styles/myn.css`, `components/menu-principal.js`) | el menú principal quieto hacía **60 recálculos por segundo** (≈ 210 ms de trabajo cada segundo) y Nuestros días igual, por tres cosas: las dos polaroids y la notita tenían **dos animaciones sobre `transform`** a la vez (Chrome entonces las hace en el procesador, no en la GPU), la lucecita del hilo rojo era un **trazo SVG animado** (siempre en el procesador, aunque sólo se ve medio segundo de cada tres) y los ojos de la abejita tenían un nombre de animación repetido (por eso **nunca parpadeaba**). Ahora el vaivén usa `rotate`/`translate`, la lucecita son dos destellitos que corren por la misma curva en la GPU y la abejita parpadea: **menú quieto ≈ 15 ms/s, Nuestros días ≈ 1 ms/s**, todo se ve igual. Además, volver del editor al menú ya no lo re-mide 4 veces (de ≈ 145 ms a ≈ 17 ms). |
| **App instalable y APK** (`android/`, `.github/workflows/apk.yml`, `manifest.webmanifest`) | ver «La app del teléfono (APK)» en el README: un **APK de verdad** (WebView, «My Love Pages») que abre el editor, pide **cámara, micrófono y ubicación** cuando hacen falta (sólo para la página del propio proyecto) y lo arma GitHub Actions firmado; la llave de firma vive sólo en Actions, nunca en el repositorio, y el APK no lleva llaves ni contraseñas. |
| **Medido** | `reposo45` (volver del editor tras 15 s quieto y en ahorro: el menú se ve), `vuelta45` (ida y vuelta por todas las pantallas), `dibujo45` (la tira no tapa; Encima/Detrás), `crear45`, `limpiar45` (sólo esa página), `camara45` (dos navegadores: filtros, foto, mandarla, verla grande, permiso negado), `visor45` (teléfonos, tableta, compu y acostado), `perf45` (trabajo quieto, memoria tras 8 idas y vueltas, tareas largas) y `jt43`; y otra vez todas las pruebas de antes, en teléfono y compu. El APK se armó aquí con una llave de prueba y se revisó su firma y permisos. **No probado en teléfonos de verdad**: ni la cámara real (linterna, 1080p, calor con filtros), ni instalar el APK en un Android, ni cómo se ve en el aparato de cada quien. Las notificaciones push no funcionan dentro del APK (WebView); en el navegador sí. |

### Fase 46: corrección, optimización y rediseño — Nuestros días nuevo, Mesecitos nuevo, bienvenida y Ultra Rendimiento

| | |
| --- | --- |
| **Crear detallito** (`components/inicio.js`, `app.js`, `components/ayuda.js`) | en pasos: **¿Qué vas a crear?** (detallito de página o **dibujito**, que abre con el lápiz en la mano), **su nombre** (empieza vacío y es obligatorio: sin nombre no se crea y lo dice), su portada y el tamaño. Sin borradores ni la abejita aquí. Sin proyectos, «Ir al editor» dice que todavía no hay; al **publicar o mandar** un detallito, la edición queda en blanco para empezar otro (y otra vez «no hay proyectos»). |
| **Configuración** (`components/ajustes-app.js`, menú principal → ⚙) | rendimiento (**Normal / Ultra Rendimiento**), sonidos de la app, música del editor, vibración, animaciones, tema, tamaño, abejita y consejos, idioma, notificaciones (lo que de verdad dice el aparato) y «Acerca de» con el aviso de la beta. Todo es lo mismo que ya usaba la app; lo fino sigue en «Ajustes avanzados». |
| **Ultra Rendimiento** (`config/preferencias.js`, `components/rendimiento.js`, `styles/editor.css`) | las animaciones siguen, pero cortitas y sencillas (sin desenfoques, sombras pesadas, brillitos ni confeti) y el ahorro se queda fijo. **Medido: el mismo recorrido (menú, Nuestros días, Mesecitos, chat) gasta 79 % menos procesador**, y todo funciona igual. |
| **Humor** (`components/chat.js`, `components/chat-animos.js`) | «Hormonal» → **Hot Cake** (hot cakes con miel, mantequilla y fresas, su vaporcito y su escena). |
| **Cositas del chat** | sin «Crear sticker» ni «Cámara» (ya están en otro lado del chat): quedan Dibujar y Espacio. |
| **Arrastrar cositas a la hoja** (`components/arrastrar-cositas.js`) | cualquier cosita del cajón (piezas, adornos, dibujos, textos, fotos, stickers, GIFs, componentes y bloques) se **arrastra y se suelta donde quieras**: con el ratón al moverla; con el dedo al mantenerla un ratito o al jalarla hacia la hoja. Al empezar, el cajón se esconde; al soltarla queda **justo ahí, elegida**, y el cajón vuelve solo. Fuera de la hoja no pasa nada. Un solo «Deshacer». Tocarla sigue siendo lo de siempre. |
| **Nuestros días** (`components/juntitos.js`, `components/rapiditos.js`, `styles/juntitos.css`) | **barrita de abajo** (Mapa · Cositas · Mesecitos · Dibujar). Todo lo del mapa junto: **cuántos kilómetros los separan** (y millas si alguien vive en EE. UU.), **mensajitos rápidos** («Besitos», «Te amo», «Cuídate» y uno escrito) que le llegan a tu amorcito de verdad, con notificación y, con la app abierta, con su tarjetita y **su propio sonido**; dónde están; **sus lugares** (añadir, tocar para editar nombre/zona/a quién avisar, verlo en el mapa, quitar) y **quién llegó o salió** (también llega con la app abierta, con su sonido). «Pronto» vive ahora en Cositas. |
| **Mesecitos nuevo** | un **anillo** con los meses y lo que va del mes, **los cumpleaños debajo** (el de tu amorcito y el tuyo, cada uno con su nombre), sus meses como **fotitos** (cada una con su página especial), **su momento favorito del mes** (cada quien el suyo, con corazones y foto), la **cápsula del tiempo** (una cartita sellada que se abre sola el día de su siguiente mes; ni el servidor la manda antes) y los **planes para celebrar** (los dos añaden y palomean). |
| **Cumpleaños** (`components/perfil.js`, `components/menu-principal.js`) | el día de tu cumpleaños, tu amorcito lo ve en sus días juntos y con un avisito para felicitarte (una vez al día); tú ves «¡Feliz cumpleaños!». Quien nació un 29 de febrero lo celebra el 28 en años no bisiestos. |
| **Bienvenida** (`components/bienvenida.js`, `styles/bienvenida.css`) | la primera vez: hola (con el aviso: **la hace una sola persona y está en beta**), tu nombre, fecha de nacimiento, país (México y EE. UU. primero), género, usuario y contraseña; crea la cuenta de verdad y guarda tu perfil. Con cuenta, sólo pregunta lo que te falte; «Ya tengo cuenta» entra; «Ahora no» deja usar el editor sin cuenta. |
| **Avisos y ventanas** (`components/ui.js`) | máximo **3 avisos** a la vez, el mismo no se repite y uno nuevo saca al más viejo; la misma ventana (o la misma pregunta) dos veces seguidas no se encima ni se contesta dos veces. |
| **Escribir sin retraso** (`components/chat.js`, `styles/mensajitos.css`) | la cajita del chat ya no se mide dos veces por letra (crece sola con CSS donde se puede): con el procesador frenado 4×, de ≈ 36 ms a ≈ 26 ms por letra (y el peor de 58 a 40). Los demás campos, ≈ 1 cuadro. |
| **Menos trabajo escondido** (`components/rendimiento.js`, `styles/editor.css`) | con Nuestros días o la bienvenida encima, el menú de abajo seguía animando ~40 cosas sin verse: ahora se pausa (Nuestros días quieto: de ≈ 350 ms a ≈ 5 ms de procesador por segundo). Y la abejita escondida mientras está «Crear detallito» (que vive detrás del menú) se esconde con `display:none`: con `visibility:hidden`, Chrome dejaba de mandar a la GPU **todas** las animaciones del menú (menú quieto ≈ 125 ms/s → ≈ 8 ms/s). |
| **México ↔ EE. UU.** | las fechas «de hoy» son las del aparato (y el servidor las acepta a un día de la suya); se quitó el `toISOString` que, de noche en México o EE. UU., daba el día siguiente (fecha máxima del cumpleaños, fechas de Mesecitos, nombre de la copia). Distancias en km y en millas. |
| **Comunicaciones** | los mensajitos rápidos llegan **al instante** si tu amorcito tiene el chat abierto (por la misma espera larga del chat) y con Nuestros días abierto el latido va cada 8 s (en vez de 25). |
| **Sin toques fantasma** (`components/tacto.js`, `styles/editor.css`, `styles/mensajitos.css`) | sin el recuadro gris de Android al tocar, el foco no se queda «apretado» en el teléfono, y el chat ya no vuelve a desenfocar su fondo en cada cuadro en pantallas táctiles. |
| **Hacia Android nativo** (`integraciones/plataforma.js`, `../android/NATIVA.md`, `../servidor/API.md`) | lo del aparato (vibrar, compartir, ubicación, push) se pide a `plataforma.js` (hoy, la web; mañana, la app nativa); la API completa del servidor sale de `servidor.py rutas`; y el plan, en `android/NATIVA.md`. La web sigue igual. |
| **Medido** | `arrastrar46`, `juntitos46` (dos teléfonos: barrita, kilómetros, mensajitos con su sonido, lugares, llegadas, Mesecitos, cumpleaños), `bienvenida46`, `avisos46` (avisos, ventanas, Ultra vs Normal), `parpadeo46` (cuadro por cuadro: barrita, hojita, humor, Mensajitos, Configuración: sin parpadeos), `tapado46`, `teclear46`, `toquechat46`, `crear46`, `api46`/`capsula46` (servidor) y todas las pruebas de antes, en teléfono y compu (las que revisaban lo que cambió a propósito —«Hormonal», crear sin nombre, «Ir al editor» sin proyectos, los cuadros de Nuestros días, la mudanza— se pusieron al día). **No probado en teléfonos de verdad**: los sonidos y la vibración en cada aparato, la ubicación real moviéndose entre lugares, las notificaciones en el teléfono, la mudanza del servidor entre dos teléfonos con túneles reales. |

### Fase 47: el dibujito tiene su propio estudio (ya no es una página)

| | |
| --- | --- |
| **Dónde** (`components/estudio-dibujo.js`, `components/dibujo-motor.js`, `styles/dibujito.css`) | Crear detallito → **Dibujito** → su nombre → **«A dibujar»**. Ya no abre el editor de páginas: abre una **hojita** (3 : 4, blanca o del color que elijas, redondita, sin nada de página), en rosa pastel y con garabatitos de corazones que se mueven despacito. |
| **Dos momentos** (como en noteit) | **Componer:** Fondo, Stickers (8 hechos aquí + 24 emojis), Texto (4 letras: a mano, cuadernito, redondita, elegante, y su color) y Fotito; abajo deshacer, el **avión para mandarlo** (con su anillo de avance) y guardar la imagen. **Dibujar:** se entra tocando la hoja (ese mismo toque ya pinta); deshacer y rehacer, el **grosor** (barrita vertical en la orilla, gruesa arriba y finita abajo, con su puntito de muestra), «listo», y abajo el cajón con 14 colores (+ el que quieras) y las herramientas. |
| **Herramientas** | **plumón**, **pincel** (engorda y adelgaza con la velocidad o la presión del lápiz, con punta fina), **lápiz** (con grano), **neón** (brilla), **cubeta** (rellena la zona tocada, sin hilitos blancos en las orillas), **borrador** y la **regla**: se mueve con un dedo, se gira con dos o con su perilla, se pega a 0°, 15°, 30°, 45°… (con un tic) y lo que dibujas junto a su orilla sale derechito. **Dos dedos tocando a la vez = deshacer.** En la compu: Ctrl+Z / Ctrl+Y, M P L N B E (herramientas), R (regla), [ ] (grosor), Supr (quitar sticker). |
| **Stickers, textos y fotitos** | se mueven con un dedo, se giran y agrandan con dos o con su manijita, se quitan con su ×, tocarlos los trae al frente y tocar otra vez un texto lo cambia. Todo se deshace. |
| **Sonidos y efectos** | un **rasgueo** mientras dibujas que sube y baja con la velocidad (distinto en cada pincel), y su sonidito al elegir herramienta, color, rellenar (con su onda), girar la regla, borrar todo (la hoja se arruga tantito), entrar a dibujar y mandarlo. |
| **Mandárselo** | el avión abre una cartita («Para Marissa 💌», con su miniatura y un mensajito opcional). La hoja se encoge, **se vuelve avioncito y sale volando con corazones**; al llegar, «¡Le llegó!» con lluvia de corazones (Dibujar otro · Ver en Detallitos · Volver al menú). Sin cuenta o sin vínculo, te lleva a vincularte y tu dibujito te espera. |
| **Cómo le llega** (`components/detallitos.js`, `styles/myn.css`) | en **su colección, como dibujo** (con su marquita «Dibujito»), y al abrirlo **se redibuja solito, trazo por trazo** (con su rasgueo); al final aparece entero con sus stickers y textos y salen chispitas. «Verlo dibujarse» lo repite, tocarlo lo termina de una y «Guardar imagen» lo baja (o lo comparte en el teléfono). Su enlace (`/d/<id>/`) también lo muestra en su hojita. |
| **Se guarda solo** | mientras dibujas, en este aparato: si cierras (o se cierra la app), en Crear detallito → Dibujito sale **«Seguirlo»** con su miniatura. Al mandarlo, se borra. |
| **Ligero** | quieto gasta ~2 ms/s (también en Ultra); dibujando, nuestro código ~14 ms/s; deshacer con 81 trazos, ~20 ms (lo más viejo se aplana en otra hoja). El plumón pinta sólo lo nuevo; los demás limpian sólo la zona del trazo. Detrás del estudio, el menú se pausa. En Ultra el fondo, el latido del avión y las sombras de los stickers se quedan quietos. |
| **Medido** | `dibujo47` (teléfono y compu): crear, cada pincel, cubeta, borrador, deshacer y rehacer, regla (derechito, moverla, girarla a 15°), grosor, stickers, texto, mover y deshacer, dos dedos, dedo de verdad, seguirlo después, mandarlo, que le llegue como dibujito con su mensajito y portadita, y que se redibuje solito. `crear46` puesto al día (el dibujito ya abre el estudio). |
| **No probado en teléfonos de verdad** | cómo suena el rasgueo en cada aparato, la presión de un lápiz (S Pen / Apple Pencil), el selector de color nativo y guardar la imagen en la galería. |

### Fase 48: ver dibujo sin congelarse, estudio más bonito y menos batería

| | |
| --- | --- |
| **Ver dibujo** (`components/detallitos.js`) | Se redibuja a menor resolución (la tarea más larga medida: ~100–170 ms con el CPU 4× más lento, antes varios segundos) y **al salir se calla de verdad** (se detiene la repetición y cualquier rasgueo). La primera vez no se puede saltar («Míralo hasta el final ♡»); después ya no se repite solo: tú eliges «Verlo dibujarse». Los dibujos tienen su **sección aparte** (Páginas / Dibujitos) y salen en **marquitos** («Sin estrenar» si no lo has visto). |
| **Cargar sólo lo que usas** (`app.js`, `components/juntitos.js`, `components/ayuda.js`) | El estudio y Dibujar juntos se cargan hasta que los abres, y al cerrar se sueltan sus hojas de memoria. Mientras dibujas, el editor queda dormido debajo (no se pinta ni corre nada) y la abejita no habla ni se ve. |
| **Batería** (`components/rendimiento.js`) | El latido interno va 2.4× más lento en reposo y 3× en ahorro; el fondo del estudio se pausa en reposo; sin `will-change` permanente en el cielo de Detallitos. Abrir el estudio ya no muestra el editor de pasada (parpadeo). |
| **Estudio** (`components/estudio-dibujo.js`, `components/dibujo-motor.js`, `styles/dibujito.css`) | El cajón **se desliza hacia arriba** y muestra Bonita, Fondo, Stickers, Texto y Fotito. **Bonita:** papel (liso, cuadritos, rayitas, puntitos), **tamaño de la hoja** (3:4, 1:1, 9:16, 4:3) y **hoja infinita** (zoom sin fin, cada zoom deja ver otro dibujo). **Zoom normal** con dos dedos o la lupa. La **regla** guía el trazo en su dirección. **Lápiz virtual:** el dedo lo mueve sin pintar y un toque lo arma (también en Dibujar juntos). Trazos exactos sin “bolitas”, borrador limpio, **opacidad**, pincel **crayón**, colores nuevos y un **selector moderno** (ruedita de tono, cuadrito, opacidad, tus colores y **gotero**). Fondo con corazones, fresas, moras y hotcakes con chocolate. |
| **Medido** | `dibujo47` (ampliado), `parpadeo48` (0 parpadeos, también con CPU 4×), `juntitos46` y las pruebas del editor, menú y publicar en teléfono y compu. |
| **No probado en teléfonos de verdad** | la batería real, parpadeos en iPhone/Android de verdad, sonidos y la presión de un lápiz. El código del editor sí se descarga al abrir la app (sólo queda dormido mientras dibujas). |

### Fase 49: menú sin encogerse, estudio pulido, mapa con zonas y Cositas remasterizado

| | |
| --- | --- |
| **Menú principal** (`components/menu-principal.js`) | Al entrar o salir de una pestaña ya no se ve chiquito y separado: se medía a media transición (con las dos vistas a la vez) y guardaba ese zoom. Ahora se mide al terminar y nunca oculto. |
| **Estudio** (`components/estudio-dibujo.js`, `styles/dibujito.css`) | El zoom es sólo de la hoja: antes la barrita crecía y ensanchaba toda la pantalla (todo se corría y se perdía el bote de basura). El «197 %» flota sobre la hoja. Al subir el cajón, la barrita se esconde suavecito y vuelve al bajarlo. Los 16 colores caben en dos filitas sin barra para deslizar. Ícono nuevo de dibujar (lápiz con corazón). **Lápiz virtual:** un dedo lo mueve y, mientras lo mueves, un toque con otro dedo (en cualquier parte) empieza a dibujar y otro lo para; sin ondas. Igual en Dibujar juntos. La hoja infinita empieza en «Zoom 0» y de ahí sólo se acerca (hasta 10 millones ×). |
| **Mapa** (`components/juntitos.js`, `components/ubicacion.js`, servidor 1.21.0) | Abre **primero donde está tu pareja** (botones para ir con ella, contigo o ver a los dos). **Editor de zonas:** «Marcar una zona» pone un lápiz virtual sobre el mapa (un dedo mueve, un toque o el otro dedo marca/para, «Mover mapa» para pasear); la línea se suaviza y se rellena sola. Cada zona es **Lugar** (avisa al llegar y salir), **Advertencia ⚠️** (avisa al entrar) o **Zona segura 🛡️** (avisa al salir), con su dibujito. Círculos desde **10 m** (antes 50) y hasta 20 zonas. El teléfono calcula si vas **quieto, caminando, en bici o en auto**: el pin brinca con 🚶/🚴/🚗, sale un cartelito con pasitos («Marissa va caminando · 5 km/h») y a tu pareja le llega un aviso (uno cada 20 min por forma de moverse). |
| **Cositas** | **Te extraño (azul)** y **Te amo (rojo)** abren una pestañita con un corazón que se llena mientras lo mantienes presionado (cada vez más rápido, con corazoncitos que suben y vibración); al soltar se mandan todos de un jalón y le llega «te dijo te amo ×37». **Enojómetro** (😒 a 🌋, con termómetro y temblorcito). El **pis** se llena con 5 y el **agua** con 14 vasitos. En lugar de «Notas», el **Marcador del amor** (quién dijo más «te amo» hoy). |
| **Medido** | `juntitos49` (teléfono y compu: mapa en la pareja, cartelito, zona dibujada con dedos de verdad, advertencia guardada, entrar a la zona, 10 m, te amo manteniendo, enojómetro, agua, marcador), `juntitos46`, `dibujo47`, `parpadeo48`, `menu36`, `crear46` y el lápiz virtual con dos dedos. |
| **No probado en teléfonos de verdad** | el GPS real (caminar o manejar de verdad), los avisos push en el teléfono, las vibraciones y el menú en el aparato donde se veía chiquito. |

### Fase 50: temas oscuros suaves, página principal nueva, hilo atado y Cositas para comparar

| | |
| --- | --- |
| **Temas oscuros** (`styles/editor.css`, `styles/myn.css`, `styles/juntitos.css`) | Ciruela suave en lugar de negro, letras crema en lugar de blanco puro. La pestañita, el riel, el cajón y las herramientas de trazo ya no son blancas en oscuro; las fotos del menú se atenúan y los controles del mapa son ciruela. |
| **Pestañita lateral** (`components/lateral.js`) | Un toque aunque el dedo tiemble (hasta 10 px) ya no se toma como arrastre; zona de toque más grande sin verse más gruesa. |
| **Página principal** (`components/menu-principal.js`) | Todo junto y centrado (sin huecos grandes), tarjetas más grandes y cómodas, fotos más grandes. **El hilo rojo** va de un alfiler en cada foto al otro y el corazón cuelga justo a la mitad (se mide dónde quedaron las fotos, aunque el menú se encoja); las fotos ya no se mecen. **«Volver»** en pastilla clarita, por encima de los garabatos. **Mis libritos** se abre encima del menú: al salir regresas al menú, no al editor. |
| **Zoom** | En el estudio, un cambio por cuadro, la hoja como una sola capa mientras pellizcas y sin tocar clases ni textos a cada movimiento. En el mapa, sin desenfoques encima de los mosaicos. |
| **Sin emojis** | Iconitos dibujados en el mapa (caminar, bici, auto, zonas y sus dibujitos), Cositas, Mesecitos, mensajitos rápidos y avisos. El lápiz del mapa es blanco. |
| **Cositas** (servidor 1.22.0) | Sin chismes, enojómetro, colapsos ni palabrotas. Cada quien ve todo lo del otro: cada tarjeta dice lo de tu amorcito al lado y el Marcador compara las 6. La de caca se llena de caquitas dibujadas. |
| **No probado en teléfonos de verdad** | el tacto de la pestañita, el zoom en un teléfono lento y cómo se ve el tema oscuro en cada pantalla. Las pantallas de bienvenida y el chat siguen con sus emojis (son parte de su contenido). |

### Fase 51: dibujos más ligeros, grosores enormes, widget con cumplemes y botones que se ven

| | |
| --- | --- |
| **Lo tapado no se pinta** (`components/dibujo-motor.js` → `ocultas`) | Un trazo que ya no se ve ni tantito porque tiene encima 3 capas opacas (plumón, pincel, neón o borrador) en todo lo que ocupa se salta al abrir, al aplanar, al repetirlo en Detallitos y al mandarlo (pesa menos). Se queda en la historia: al deshacer lo de encima, la hoja se vuelve a armar y reaparece. Siempre por lo seguro (lo de antes de un relleno de cubeta no se toca). Probado: se ve idéntico pixel por pixel. |
| **Deshacer sin límite** | En el estudio se puede deshacer hasta el principio (antes, sólo los últimos ~80 trazos). |
| **Grosor** | De 2 a **500** en el estudio (antes 90) y de 1 a 120 en Dibujar juntos (antes 40); la muestrita no tapa la hoja. |
| **Widget de los días** (`components/perfil.js`, `components/menu-principal.js`) | Si lo más cercano es un cumpleaños, abajo dice cuánto falta para su cumplemes; al pasar el cumpleaños, el cumplemes vuelve a ser lo primero. |
| **Cositas** | Las caquitas van en su propia filita (ya no tapan el texto) y el texto sobre el «líquido» lleva un halito para leerse siempre. |
| **Botones** | «Listo, quiero mandarla» y «Seguir editándola» ya no se salen de la pantalla; la fila del grosor de Dibujar juntos tampoco. Un revisor automático recorrió 20 pantallas a 360 px buscando botones cortados o tapados. |
| **Menús más ligeros** | Sin librito abierto, «Crear detallito» ya no se arma escondido debajo del menú (se arma al cerrarlo): capas de 127 a 71 y cambios de pantalla 15–35 % más ligeros (medido con el CPU 4× más lento). Lo que se está cerrando ya no cuenta como «tapando». |
| **No probado en teléfonos de verdad** | la fluidez real de los menús y del deshacer en dibujos muy grandes. |
### Fase 52: responder mensajitos, asas que jalan, menú sin brincos, 4 modos y Nuestra casita

| | |
| --- | --- |
| **Responder** (`components/chat.js`, servidor 1.24.0) | Como en WhatsApp: desliza una burbuja a la derecha (o en su menú, «Responder», ahora la primera opción). Arriba de la barrita sale «Respondiendo a…» con una ✕ para cancelar (también Atrás o Escape). La respuesta lleva la cita del original (texto, audio, sticker, foto o GIF) y tocarla te lleva a ese mensajito y lo señala. El servidor guarda una copia chiquita del original, sólo como texto. |
| **Asas que jalan** (`components/ui.js` → `jalarParaCerrar`) | Todas las pestañitas de las hojitas (Juntitos, el estudio de dibujo, Exportar en el teléfono y las de la casita) siguen al dedo y, al soltarlas abajo (o con un jalón rápido), cierran la hoja; si no, regresan con un rebote. |
| **Menú sin brincos** (`components/menu-principal.js`) | Al ir a Configuración y volver, el menú ya no se hace chiquito ni Configuración se hace grande: el ajuste de tamaño es sólo del inicio, se recuerda y no se mide a media transición. Sus corazoncitos que suben ya no hacen que se deslice en pantallas muy chiquitas. |
| **4 modos** (Configuración) | Ultra rendimiento, Rendimiento, Equilibrado (lo recomendado) y Calidad, con lo que hace cada uno; cada modo deja descansar los adornos antes o después. |
| **Crear detallito** | En lugar de la ✕, «Volver», que te regresa al menú principal (no al editor). |
| **Pincel con zoom** | En la hoja normal (sin zoom infinito), acercarte ya no hace el pincel más finito: mide lo mismo hasta que tú lo cambies (y la muestrita del cursor lo enseña a su tamaño real). Con zoom infinito sigue como antes. |
| **Nuestra casita** (`components/casita.js`, `styles/casita.css`, servidor 1.24.0) | Un jueguito de los dos estilo Toca: jardín (árbol con columpio, buzón, flores y la casita por fuera), sala, cocina, recámara y baño en una tira que se desliza de lado, con día y noche según la hora. Cada quien tiene su monito, vestido de entrada según lo que eligió en su perfil (mujer u hombre), y en el **Vestidor** (botón, ropero o espejo) cambia peinado, ropa, colores, zapatitos, piel y accesorios. Tocar el piso camina; tocar un mueble lo usa: sillón y sillas (sentarse), cama (dormir con su cobija y sus «z z z»), tina (bañarse con espuma), refri (comer), estufa (cocinar), columpio, tele, lámparas (luz de cada cuarto), cortinas, buzón con frasecitas. A tu monito lo puedes cargar con el dedo y soltarlo donde quieras (si lo sueltas en un mueble, lo usa). Tocar al monito de tu amorcito: lo abrazas con corazoncitos. **Decir** pone un globito que tu amorcito ve. **Decorar** cambia pared, tapiz y piso de cada cuarto y pone cositas (osito, globo, cuadrito, flores, estrellitas, foquitos, gatito, cojín) que se acomodan con el dedo; mantener presionada una la quita (con «Deshacer»). Todo se ve en el teléfono de los dos al momento (el servidor contesta en cuanto algo cambia) y la casa es de los dos. Se carga sólo al abrirla y se limpia al salir. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×860: con dos cuentas vinculadas, sentarse, dormir, cargar y soltar al monito, vestirse, decorar, decir y apagar la luz se ven en el otro teléfono; responder deslizando y por el menú; menú igual tras 3 idas a Configuración; los 4 modos; «Volver»; el pincel con zoom; y las pruebas de fases anteriores. |
| **No probado en teléfonos de verdad** | la sensación del arrastre de los monitos y de las asas en Android e iOS reales, ni la casita con conexión lenta. |
### Fase 53: Nuestra casita, un juego de pareja de verdad (modular, bonito y con todo guardado solo)

| | |
| --- | --- |
| **Más espacio** | Al entrar a la casita se esconden la cabecera y la barra de Juntitos: queda una barrita delgada abajo, «Volver atrás», que regresa a Cositas (Atrás del teléfono hace lo mismo, cerrando antes lo que esté abierto). Botón **Completa**: pantalla completa de verdad en Android y compu (en iPhone, la casita ocupa toda la pantalla de la app). |
| **Cuartos grandes** | Jardín, sala, cocina, recámara y baño más anchos, con techo y lámpara colgante, tapices (rayitas, puntitos, corazones, ladrillo, azulejo, cuadritos, estrellitas) y pisos (madera, madera clara, mosaico, alfombrita, barro, pasto). En el teléfono, la casita se ve grande y se desliza de lado; abajo, los cuartitos para brincar a cada cuarto. Día, tarde y noche según la hora: sol o luna, nubes, mariposas o luciérnagas, ventanas con su cielo. Profundidad: lo de adelante tapa a lo de atrás, monitos incluidos. |
| **Más de 50 cosas** (`components/casita/catalogo/`) | Sala (sillones, tele con 3 canales, lámpara, librero, tocadiscos con musiquita, pecera con peces, chimenea, alfombra), cocina (refri que da de comer, estufa que hace hotcakes, fregadero con agua, cafetera, tostador, mesa, sillas, alacena), recámara (cama para dos con cobija, buró, ropero, escritorio con laptop, osito, cajita musical con canción de cuna), baño (tina con espuma, excusado que le jalas, lavabo, espejo, toallas, patito, tapete), jardín (árbol con columpio, banca, buzón con cartitas de amor, flores que crecen, fuente, farol, asador de elotes, arbusto, puerta, casita del perro), decoración (plantas, cuadros, sus fotos, reloj que da la hora de verdad, ventanas con cortinas, repisa, foquitos, globo, cojín, estrellitas, letrero «Nuestro hogar») y mascotitas (gatito, perrito, conejito) que hacen su ruidito. |
| **Acomodar** | Todo se puede mover con el dedo (se levanta, se inclina al arrastrarlo y cae con un rebotito y polvito), voltear, cambiar de color y quitar (al bote de basura que aparece al arrastrar, o con su botón, con un «poof»). «Deshacer» regresa lo último. El catálogo empieza en lo del cuarto donde estás y lo nuevo cae hasta adelante. Al acomodar, la casita se aleja un poquito para que el cajón no tape el piso. «Pared y piso» pinta cada cuarto. |
| **Más cosas que hacer** | Tocar el piso camina (y si es lejos, corre). Cargar a tu monito y soltarlo en un mueble lo usa. Tocar a tu monito: Saludar, Bailar, Brincar, Besito, Aplaudir, Reír (y Comer o Soltar lo que traiga). Tocar al de tu amorcito: Abrazar, Besito, Chócalas, Bailar juntos y Regalarle lo que traigas (le llega a la mano). Caritas según lo que hacen (dormido, feliz, comiendo, besito). |
| **Sonidos de juguete** (`casita/sonidos.js`) | Hechos al momento, sin archivos: pasitos, «pop», «boing», «poof», burbujas, chisporroteo, agua, maullido, ladrido, cuac, besito, abrazo, campanita, regalo y musiquitas; respetan el volumen y el «sin sonidos» de la app. |
| **Sin la onda rosa** | Tocar cosas en la casita ya no hace la onda de color de los botones de la app. |
| **Todo se guarda solo y en tiempo real** (servidor 1.25.0) | La casa viaja en cambios sueltos que el servidor aplica en orden: si los dos acomodan a la vez, nada se pisa. Arriba dice «Guardando…» / «Todo guardado» y si tu amorcito está en la casita. La casita de la Fase 52 se pasa sola a la nueva (con sus colores y sus cositas). |
| **Hecho por módulos** (`components/casita/`) | `index.js` (el juego), `cuartos.js` (cuartos y su acomodo de entrada), `catalogo/` (un archivo por categoría + `index.js`), `monito.js` (dibujo y ropa), `acciones.js` (qué pasa al tocar algo, gestos), `paneles.js` (vestidor, decir, pared y piso, catálogo, menú de los monitos), `sonidos.js`, `sincro.js` y `iconos.js`. Para agregar algo nuevo: una cosa → su archivo de catálogo (tamaño, capa, dibujo, `lugares` para sentarse/acostarse, `al` para su acción, `colores`); una acción → `acciones.js`; un cuarto → `cuartos.js`; ropa → `monito.js`; un sonido → `sonidos.js`. El servidor no necesita cambios para nada de eso. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800, con dos cuentas vinculadas: la casa de entrada se guarda, sentarse, refri y comer, bailar, abrazo (se abrazan los dos), regalo que llega a la mano, poner/arrastrar/voltear/color/quitar/deshacer, pared y tapiz, tele, luz y tocadiscos se ven en el otro teléfono; pantalla completa; «Volver atrás»; sin la onda rosa; sin errores; y las pruebas de fases anteriores de Juntitos, menú y rendimiento. |
| **No probado en teléfonos de verdad** | cómo se sienten el arrastre y el desliz en Android e iPhone reales, el volumen de los sonidos en bocinas de teléfono, la pantalla completa real (los navegadores de prueba no la muestran igual) y la casita con internet lento. |

### Fase 54: la casita crece — cocinar y comer juntos, mensajes y cartitas, monitos 2.0 y luz bonita

| | |
| --- | --- |
| **Sonidos sí, canción del editor no** | Al entrar a la casita la canción del editor se calla sola (y vuelve al salir) y el motor de sonido ya no se duerme mientras juegan, así que los sonidos del juego siempre se oyen. Tienen su propio interruptor y volumen (botón de bocina en la barrita de abajo), aparte de los del editor. |
| **Tus propios sonidos** (`assets/sonidos-casita/`) | Una carpeta por sonido (68, con su nombre: `paso/`, `beso/`, `sarten/`, `carta-llega/`, `musica-fiesta/`…), cada una con su notita de cuándo suena. Deja ahí tu `.mp3`, `.m4a`, `.ogg` o `.wav` y suena el tuyo; si dejas varios, se turnan. La lista (`indice.json`) se rehace sola en GitHub con la acción «Sonidos de la casita» (o `node herramientas/sonidos-casita.mjs`). En Ajustes se puede escuchar cada sonido para saber cuál es cuál. |
| **Cocinar y comer juntos** (`casita/mesa.js`, `catalogo/recetas.js`) | La estufa abre «¿Qué cocinamos?» con 11 recetas (hotcakes, huevitos, quesadillas, sopita, espagueti, ramen, pozolito, pizza, pastelito, galletitas, chocolate) en sartén, olla u horno; el asador hace elotito, hamburguesa y brochetitas; el micro, palomitas; la licuadora, licuado. Lo cocinado queda en la mano y, al tocar una mesa, se sirve para los dos (un plato de cada lado). Tocar la mesa con comida: tu monito se sienta en la silla de junto y come con cucharita, bocado por bocado. Si los dos están sentados en la misma mesa: corazones, ojitos de amor y «¡Provecho, amor!». Cada plato se guarda por separado, así que si comen a la vez nadie le borra los bocados al otro. |
| **Mensajes y cartitas** (`casita/mensajes.js`, servidor 1.26) | «Mensajes» reemplaza a «Decir»: un chat chiquito con frases rápidas; lo que escribes sale como globito arriba de tu monito, en vivo en el teléfono del otro, con numerito de no leídos y «Visto». Las cartitas (hasta 1000 letras, en papel de renglones) llegan al buzón del jardín: se levanta su banderita, brinca un sobrecito y, al tocarlo, tu monito va, la lee y se queda con la cartita en la mano. Todo se pinta sólo como texto. |
| **Monitos 2.0** (`casita/monito.js`) | Sombreado suave en cara, ropa y pelo; 12 peinados (nuevos: lacio, trenza, afro, rapado), 4 estilos de ojitos, pecas, 10 prendas de arriba (nuevas: suéter, camisa, chamarra, pijama), jeans, tenis/botas/flats, 13 accesorios (gorrito, pasador, bufanda, aretes). Caritas nuevas (ojos de corazón al abrazarse, besarse o comer juntos; sorpresa al recibir un regalo o al cargarlos), respiran, parpadean y miran a los lados cuando están quietos, tocan el piano y se bañan en la regadera. |
| **Gran actualización** | Cuartos nuevos **Estudio** (piano con teclado de verdad, guitarra, videojuegos, bocina de fiesta que llena el cuarto de lucecitas, caballete que se va pintando, telescopio, globo terráqueo, librero, sillón de leer, puff, lámpara de arco, neón, corcho, póster, micrófono de karaoke) y **Terraza** (alberca inflable, hamaca, camastro, sombrilla, mesa de picnic, foquitos, fogata con malvaviscos, hielera, regadera de plantas que hace crecer las flores, bici, cactus, flamenco), más microondas, licuadora, frutero, bote de basura, especiero, regadera, lavadora, cesto, tocador, lámpara de lava, baúl de juguetes, banderines, calendario, planta alta, espejo de sol, hámster, pajarito y tortuguita: 47 cosas nuevas. A una casita que ya existía se le agregan los cuartos nuevos solos. Las mascotas pasean solitas y, con el osito, el cojín, el flamenco y otras cosas, se pueden cargar con el dedo mientras juegan. Cada día hay un **regalito** en la sala. |
| **Luz y sombras suaves** | Rayitos de sol que entran por las ventanas (con polvito flotando), lámparas, farol, neón, fogata y tele que alumbran de verdad de noche o con el cuarto apagado, luz cálida de la tarde, viñeta suave, texturas finitas en paredes y pisos, sombritas en lo de la pared y sombras dobles (suaves) en los monitos. En Rendimiento y Ultra se quitan los extras caros (mezclas de luz, polvito, texturas) y la casita sigue viéndose bonita. Además se arregló una regla de Ultra que nunca aplicaba. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800, con dos cuentas vinculadas: cuartos nuevos con su acomodo, canción del editor pausada y motor despierto, mensajes (como texto, globito, numerito, «Visto»), cartita por el buzón (banderita, leerla, leída en el servidor), cocinar pizza al horno (el otro ve la estufa prendida), servir dos platos (guardados en el servidor), comer juntos con fiestita en los dos teléfonos y platos que se acaban, cargar al gatito, piano, bocina de fiesta, luces de noche, rayo de sol, vestidor nuevo (el otro ve la ropa), Ajustes con los 68 sonidos, regalito del día y una casita de antes que estrena Estudio y Terraza; sin errores. Regresión de las fases 36–53. |
| **No probado en teléfonos de verdad** | cómo suenan los sonidos y el piano en bocinas reales, si el motor de sonido despierta bien en iPhone tras bloquear la pantalla, el rendimiento de las luces (mezclas y sombras) en teléfonos Android sencillos, y archivos de sonido tuyos reales en las carpetas (la lista se probó vacía). |

### Fase 55: Jueguitos, estilo pixel, puertas, lluvia, columpio y mensajes como en Roblox

| | |
| --- | --- |
| **Jueguitos** | Nueva pestaña en la barra de Juntitos, junto a «Dibujar»: cada juego en su cuadrito («Nuestra casita») y uno de «Pronto habrá más». La casita ya no está en Cositas y «Volver atrás» regresa a Jueguitos. |
| **Estilo pixel** | Las cosas, los monitos, los platitos y lo que traen en la mano se ven en pixel art (un filtro que los cuadricula); los botones siguen igual. Se puede quitar en Ajustes y se quita solo en Ultra rendimiento. |
| **Siempre al frente** | Los monitos van enfrente de los muebles y las mascotas también (nunca quedan tapados). Ya no se voltean a cada rato al cargarlos ni mueven la cabecita de lado a lado. |
| **Paredes con puerta** | Entre cuarto y cuarto (adentro) hay una pared con su puerta, que se abre sola cuando un monito pasa (con su sonidito). |
| **Cosas en el piso y física** | Soltar lo que traes lo deja tirado en el piso (cae con rebotito) y se recoge al tocarlo. Las cosas chiquitas se pueden poner encima de mesas, burós, barras, repisas y muebles (se quedan arriba y se ven enfrente); si las sueltas en el aire, caen al mueble de abajo o al piso, y jugando, si las avientas, se resbalan. |
| **Cositas** | Categoría nueva para llenar huecos: florero, velitas, taza, pila de libros, portarretrato, lamparita, radio, frasco de galletas, tetera, despertador, pecerita, plantita y pastel de cumple; más trampolín (para brincar) y maquinita de arcade. |
| **Lluvia y ambiente** | Botón de nube en la barrita de abajo: llueve para los dos (gotas, charquitos, cielo gris, ventanas mojadas, sonido de lluvia y truenos) y el perrito se mete a su casita (a las casitas de antes se les agrega una en el jardín). Afuera se oyen pajaritos de día, grillos de noche y carros que pasan (se ve uno pasar por el jardín), cada uno con su carpeta en `assets/sonidos-casita/`. |
| **Día, tarde y noche** | Tocar el reloj cambia la hora de la casita para los dos: día → tarde → noche → la hora de verdad. |
| **Columpio** | Al subirte sale «Pídele a … que te empuje» (y puedes pedirlo desde tus gestos); tu amorcito, al tocarte, tiene «Empujar el columpio»: camina detrás de ti, te empuja y vuelas alto en los dos teléfonos. |
| **Piano** | Tres octavas (se desliza a los lados, empieza en el Do de en medio). Al tocarlo sólo suena el piano (los botones de la casita ya no hacen el sonido del editor) y tu amorcito oye tus notas si está cerquita (más bajito entre más lejos). |
| **Mensajes como en Roblox** | «Mensajes» abre una barrita delgada para escribir, sin cajón que tape la casa. Lo que escriben sale en globitos arriba de su monito, hasta 3 seguidos: al llegar otro se va el más viejo. Un cajoncito guarda los de esta vez y se limpia al salir. Las cartitas siguen en el buzón (botón de sobre en la barrita). |
| **Gestos** | La tablita ahora tiene título y cuadritos: Saludar, Bailar, Brincar, Besito, Beso volado, Corazón, Aplaudir, Reír, Guiñar, ¡Sorpresa!, Pensar, Estirarse, Tristecito y Enojadito; juntos: Abrazar, Besito, De la mano, Chócalas, Bailar juntos, Cosquillas y Selfie (con flash). |
| **Barrita de cuartos** | Se puede esconder con su flechita (queda su botoncito) y se acuerda. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800 con dos cuentas: Jueguitos, pixel, monitos y mascotas al frente, puerta que se abre, soltar y recoger, globitos (3 máximo) y cajoncito limpio al volver, lluvia y perrito a su casita en los dos, reloj día/tarde/noche en los dos, columpio con «pídele» y empujón visto en los dos, gestos nuevos, piano de 3 octavas que sólo suena a piano y que ella oye cerca, florero encima de la mesa y barrita de cuartos que se esconde; sin errores. Regresión de las fases 46–54. |
| **No probado en teléfonos de verdad** | el filtro pixel en iPhone (si se ve raro, se apaga en Ajustes → «Estilo pixel»), qué tan fluido va con lluvia en un Android sencillo y el teclado del teléfono con la barrita de mensajes abierta. |

### Fase 56: pixel art de atardecer, clima con tormentas, gráficos de verdad y mensajes en la burbujita

| | |
| --- | --- |
| **Fondo en pixel art** | El jardín y la terraza tienen un fondo nuevo dibujado pixel por pixel (`casita/fondo.js`): cielo con tramado, nubes con orilla iluminada (rosita en la tarde), estrellas, sol o luna, la ciudad a lo lejos con ventanitas que se prenden, casitas con techito y chimenea, árboles (algunos de otoño), faroles y pasto. Se dibuja una sola vez en un lienzo chiquito y se agranda sin suavizar; sólo se redibuja si cambia la hora, el clima o el perfil. |
| **Clima** | El botón de abajo abre «El clima y la hora»: Soleado, Lluvia, Tormenta y Tormentota, y Día, Tarde, Noche o la de verdad (lo ven los dos). Con tormenta todo se oscurece, la lluvia es más tupida y caen relámpagos: destello doble que ilumina la escena (y echa sombras desde Calidad) y el trueno llega después, más tarde y más bajito entre más lejos cayó. La tormentota trae viento (árboles, sombrilla y foquitos se mecen; lluvia chueca) y rayos más seguidos. |
| **Gráficos (Ajustes)** | Cinco perfiles que de verdad cambian lo que se dibuja: **Máximo rendimiento** (sin animaciones de adorno, sin filtros, 1 partícula), **Rendimiento** (animaciones básicas, 2), **Equilibrado** (pixel art, brillos de lámparas, rayos de sol, 4), **Calidad** (pixel más fino, sombras en el piso, polvito de luz, sombras de los relámpagos, 8) y **Ultra calidad** (todo, 12 partículas, reflejos de los monitos en el piso y los charcos, y una capa **WebGL 2** con luces en tiempo real, lluvia y relámpagos sombreados, luciérnagas y viñeta). La capa dibuja a media resolución, a 30 cuadros como mucho, baja sola la resolución si el teléfono va lento, no redibuja si nada cambia y se detiene al esconder la app. Si el teléfono no tiene WebGL 2 (o se pierde), Ultra se queda con lo de Calidad y lo avisa. El perfil se guarda; el primero sale del modo de Configuración. |
| **Mensajes en la burbujita** | «Mensajes» ya no abre barra: sale una burbujita de diálogo arriba de la cabeza de tu monito y ahí escribes (la sigue si camina; abajo tiene historial, cartitas, cerrar y mandar). Al abrir el teclado la casita no cambia de tamaño: sólo se sube lo justo para que tu monito y su burbujita queden arriba del teclado, y al cerrarlo todo regresa. Se arregló lo de «todo crece al abrir el teclado»: el navegador desplazaba la página para mostrar el campo (ahora se regresa sola) y la letra es de 16 px (el iPhone ya no hace zoom). |
| **Arreglos** | Los monitos y las mascotas voltean al instante (ya no giran como hoja de papel). En la hamaca el monito se acuesta en la curva de la tela, más chiquito y meciéndose. Pantalla completa, girar el teléfono y volver de otra app vuelven a medir y repintar la casita (contra la pantalla negra). Lo pendiente de guardar sale aunque te vayas. |
| **Acomodar** | Botón **Vaciar**: este cuarto o toda la casa (no se vuelve a llenar sola al entrar); todo se puede regresar con «Deshacer». |
| **Sonidos** | 18 sonidos nuevos que sí suenan a lo que son, cada uno con su carpeta: refri (chupón y zumbido), buzón (tapita de metal), baúl y ropero (madera), tapa y tirar del bote de basura, hielera (hielitos), neón (zumbido), apagador, compu, ¡auch! del cactus, fruta, hojear un libro, hojitas de las plantas, regar, frasco de galletas, truenos lejanos y viento; el trueno de cerca ahora truena y luego retumba. |
| **Entrar y salir** | Al entrar sale «Compilando las cositas» mientras prepara los dibujos, el fondo, los sonidos, las luces y la casa. Al salir se cierra todo: la capa de luces, los relámpagos, el teclado, los temporizadores y la casita misma (no queda nada corriendo). |
| **Bloques (editor de páginas)** | Ahora son profesionales y sin color (negro, grises y blanco, letra Jost): Barra superior, Portada, Características, Texto con imagen, Cifras, Galería, Video, Testimonio, Logotipos, Precios, Preguntas frecuentes, Llamado a la acción, Contacto, Separador, Navegación y Pie de página. Sus enlaces de ejemplo apuntan a `https://tusitio.com` para que los cambies. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800 con dos cuentas: carga «Compilando las cositas», voltear sin transición, los cinco perfiles (clases, filtro pixel de 4 y de 3, partículas, perfil guardado, capa WebGL 2 prendida), fondo pixel en jardín y terraza, tormenta y noche vistas en los dos, relámpago con su trueno después, tormentota, burbujita encima de la cabeza con letra de 16 px, teclado simulado (la casita no cambia de tamaño, sube lo justo y regresa al cerrar), mensaje visto por ella, salir de pantalla completa, girar el teléfono, hamaca, refri con su sonido, vaciar cuarto, deshacer, vaciar toda la casa (vista por ella y sigue vacía al volver), salir sin dejar nada; los 16 bloques caben, sin color y sin quejas de la abejita. Regresión de las fases 46–55. |
| **No probado en teléfonos de verdad** | la capa WebGL 2 de Ultra en teléfonos reales (calor y fluidez), el teclado de verdad en Android e iPhone (se simuló achicando la pantalla), la pantalla negra (no se pudo reproducir aquí: se arregló repintando al cambiar de pantalla completa, girar o volver), cómo suenan los sonidos nuevos en bocinas reales y los reflejos de Ultra en Firefox (ahí no hay reflejos; no se rompe). |

### Fase 57: monitos nuevos en pixel art, todo pixel, mensajitos con animación y más piso

| | |
| --- | --- |
| **Monitos nuevos** | Personajitos en pixel art de tres cuartos (como los de la foto de referencia), hechos cuadrito por cuadrito (`casita/monito.js`, rejilla de 25 × 41): sombreado y contorno de cada parte calculados solos, caritas en pixel (feliz, dormido, corazones, guiño, sorpresa, enojado, besito…) y las mismas partes que se mueven al caminar, saludar, sentarse o dormir. Personalizables: 14 peinados (nuevos: Cola alta y Picos), 12 colores de pelo, **color de ojos** (8), 4 estilos de ojitos, pecas, 8 tonos de piel, 11 prendas de arriba (nueva: Tirantes), 5 de abajo (nuevo: Deportivo), 3 calzados y 13 accesorios. El pelo largo se mece al caminar. |
| **Todo en pixel art** | Paredes con tapiz pixel (8 diseños), pisos pixel (madera, madera clara, mosaico, alfombrita, barro, pasto, duela), la cerca, la fachada de la casa (con ventanas que se prenden de noche), el caminito y el barandal de la terraza dibujados en pixel (`casita/texturas.js`), lluvia de gotitas pixel (más tupida con tormenta), charquitos pixel, columnas y muros con sombras en escalones, y la interfaz con letra pixel («Jersey 10»), esquinas cuadraditas y bordes de dos cuadritos. Todo se dibuja una vez y se guarda. |
| **Mensajitos rápidos** | «Besitos», «Te amo», «Cuídate» o uno escrito ya no salen en una tarjetita para tocar: llega una animación en toda la pantalla (besitos que flotan, corazones que suben y laten, estrellitas que caen, un sobrecito que se abre) con el texto de lo que te mandó; no tapa nada, no se puede tocar y se va sola. Si están en la casita, su monito también te lo dice con un gesto y su globito. |
| **Más piso** | El mundo ahora mide 640 de alto: el piso es más hondo y ese espacio de enfrente ya se puede usar para acomodar (lo nuevo cae ahí). El bote de basura sale arriba al arrastrar, para no ocupar el piso. |
| **Detallitos** | Chispitas al cambiarte de ropa, el pelo largo que se mueve con el aire, nubes más claras en la tarde. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800 con dos cuentas: monito pixel (cuadritos nítidos, sin filtro, con sus partes), texturas de pared y piso, lo de enfrente de afuera en pixel, color de ojos (ella lo ve), mensajito real mandado por el servidor (animación sin nada que tocar, su texto, su monito lo dice y se va sola), piso más hondo, basura arriba, lluvia pixel y saludo; regresión de la Fase 56 y anteriores. |
| **No probado en teléfonos de verdad** | Cómo se ve la letra pixel en iPhone (si no carga, usa la de siempre), el rendimiento con todas las texturas en un Android sencillo y la animación de los mensajitos con la app en segundo plano. |

### Fase 58: monitos 2.5D, lluvia con física, necesidades, las traes, voz en vivo y decorar más fácil

| | |
| --- | --- |
| **Mensajes sin salir del juego** | Mandar un mensajito en la casita ya no te saca: por un ratito después de mandar (y al abrir o cerrar el teclado) «Atrás» y «Volver atrás» no hacen nada. La burbujita se cierra sola al mandar. Tocar a tu monito tiene «Decir algo» como primera opción. |
| **Monitos 2.5D** | Al sentarse, el muslo se dobla hacia adelante y la pierna cuelga desde la rodilla (las dos rodillas juntitas, la de atrás un poco más oscura) en lugar de achicar las patas; los pies se mecen. Lo que cargas va dentro de la mano y se mueve con el brazo. Al caminar se quitan los gestos que se quedaban pegados (brazos en loop). Más atrás en el piso se ven un poquito más chiquitos. Caritas con ojos, boca y chapitas reacomodados. |
| **Mundo más grande** | Los cuartos son más anchos (sala 820, cocina 780, recámara 820, baño 720, estudio 800, terraza 880) y el mundo mide 720 de alto: todo lo que es piso se puede usar. El carro pasa detrás de la cerca. Hay sol (más naranja en la tarde) y luna en el cielo. |
| **Lluvia con física** | Gotitas pixel con gravedad y viento según el clima que cubren todo lo de afuera, se rompen en salpicaduras al tocar el piso y hacen ondas en los charcos (`casita/lluvia.js`). Cuántas gotas y cuántos cuadros por segundo, según el perfil de gráficos (en Máximo rendimiento se queda la lluvia sencilla). Tocar un charco: tu monito va y brinca en él (salpica, suena y divierte), y tu amorcito lo ve. |
| **Necesidades** | Hambre, sed, baño, ducha, sueño y diversión (`casita/necesidades.js`), en una barrita del HUD. Bajan poco a poco; se llenan del 0 al 100 en un minuto haciendo la acción (dormir, bañarse, ir al baño). El hambre depende de lo que comas (una galleta poquito, un platillo de la mesa mucho) y las bebidas quitan la sed. Jugar juntos quita el aburrimiento. Tocar una barra lleva a tu monito a lo que la llena. Se guardan en tu teléfono. |
| **Las traes** | Desde el menú de tu amorcito: «Jugar a las traes» (`casita/traes.js`). Los dos corren a la misma velocidad, quien la trae atrapa al otro al alcanzarlo (con dos segundos para escapar), hay marcador y dura dos minutos. |
| **Decorar más fácil** | Arrastra una cosa del cajón hacia arriba y suéltala donde la quieras (o en la basura); pestaña «Recientes» con lo último que pusiste; al elegir algo salen sus colores para escoger de un toque, «Duplicar» y «Otro color». Diez cositas lindas nuevas en pixel: cojín de corazón, lámpara de nube, estrellitas de luz, arbolito con foquitos, fuerte de cobijas, osito gigante, juego de té, pizarrita de amor, gatito en su canasta y rosita. |
| **Optimizado** | Lo que está a más de un cuarto de distancia no se dibuja ni se anima. La lluvia con física sólo trabaja si llueve y se ve algo de afuera. |
| **Voz en vivo** | Botón de micrófono en la barra: llama a tu amorcito, a él o ella le sale «Contestar» y hablan los dos mientras juegan (`casita/voz.js`). Va directo entre los dos teléfonos (WebRTC, Opus estéreo a 128 kbps con corrección de errores); el servidor sólo pasa la oferta y la respuesta (`POST /api/casita/voz`, servidor 1.27). Se puede silenciar y colgar, y la canción del editor se calla mientras hablan. |
| **Audios del chat** | Al grabar un audio la canción del editor se pausa (para que no se grabe) y vuelve al terminar. |
| **Stickers y galería** | Mantén presionado un sticker que te mandó tu amorcito: «Guardar en mis stickers» (queda en favoritos). En «Cositas»: «Galería» manda una foto o un GIF como foto (las fotos se achican a 1600 px en JPG) y «Sticker animado» convierte un GIF de tu galería en sticker que se mueve (hasta 3 MB, se sube tal cual). |
| **Servidor 1.27** | `POST /api/casita/voz` (señales de la voz, 60 s, despiertan la escucha), `GET /api/casita` devuelve `voz`, `tipo: "animado"` en `/api/chat/media` (gif o webp, 3 MB), las fotos pueden ser gif (4 MB) y la colección acepta stickers de GIPHY. Hay que correr `librito actualizar` en el teléfono del servidor. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800 con dos cuentas: cuartos más grandes, lo lejano sin dibujar, sentarse con las piernas dobladas, la cosa en la mano, gestos que se quitan al caminar, carro detrás de la cerca, sol y luna, lluvia con gotas, brincar en un charco, barras de necesidades (dormir llena en un minuto, galleta contra platillo), ir a la ducha, las traes (misma velocidad, atrapar y cambiar en los dos), mandar un mensaje sin salir (con «Atrás» justo después), arrastrar del cajón, Recientes, colores, Duplicar y Deshacer, cositas nuevas, voz en vivo conectada de verdad con micrófono de prueba (en alta definición) y colgar, guardar un sticker de ella, sticker animado de un GIF y mandar un GIF por Galería; regresión de las fases 52 a 57. |
| **No probado en teléfonos de verdad** | La voz en vivo entre dos redes celulares: sólo usa STUN (sin servidor TURN), así que en algunas redes móviles o con algunos módems puede no conectarse (avisa «la red no dejó conectarse»). También falta ver en un Android sencillo el rendimiento de la lluvia en Calidad/Ultra y cómo se sienten el arrastre del cajón y los charcos con el dedo. |

### Fase 59: cuartos 2.5D, sentarse como en Toca, cielo vivo y lluvia fija

| | |
| --- | --- |
| **Sentarse de frente** | Al sentarse, el monito tiene su propio dibujo en pixel, como en Toca: el regazo (los muslos hacia ti, con luz arriba), las rodillas, las canillas que cuelgan con su sombrita y los zapatos de frente; con falda o vestido, la tela cubre el regazo. Los pies se mecen por turnos. Ya no se doblan ni se achican las piernas paradas. |
| **Caminar bonito** | Un solo rebotito por paso (antes se sumaban dos), brazos y piernas con poco movimiento (ya no aletean) y el brazo izquierdo se dibuja al frente del cuerpo (las manos ya no quedan detrás). |
| **Cuartos 2.5D** | La base de la pared entre cuartos se ve en perspectiva sobre el piso y se acomoda según dónde mires al deslizar (pixel art). La pared llega hasta el piso y la puerta está parada en él (desde la Fase 58 quedaba un hueco). Afuera hay paralaje: la ciudad y el cielo se mueven más despacio que la casa. |
| **Cielo vivo** | Nubecitas pixel que pasan despacito (rosas en la tarde, grises con lluvia), estrellitas que titilan y estrellas fugaces de noche, y pajaritos que cruzan aleteando de día (`casita/cielo.js`). En Máximo rendimiento se queda quieto. |
| **Sol y ciudad** | El sol se queda arriba en el cielo también en la tarde (ya no baja hasta la ciudad). La ciudad es la misma de día, tarde y noche: sólo cambian las luces y los colores. |
| **Lluvia fija** | Las gotas viven en el mundo: al deslizar ya no te siguen, se quedan cayendo en su lugar, y cubren todo lo de afuera de lado a lado y de arriba a abajo, sin pedazos sin lluvia. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800 con dos cuentas: el dibujo de sentado (y que las piernas paradas no se vean), el brazo al frente, un solo rebote y movimientos chiquitos al caminar, la base de la pared en perspectiva que cambia con la cámara, la pared hasta el piso, el paralaje, nubes, estrellitas, pajaritos y estrellas fugaces, el sol arriba en la tarde, la ciudad igual de día y de noche, y la lluvia que no sigue a la cámara y cubre todo; regresión de las fases 52 a 58. |
| **No probado en teléfonos de verdad** | Cómo se siente el paralaje y la lluvia al deslizar con el dedo en un Android sencillo, y el rendimiento del cielo vivo en iPhone. No hace falta `librito actualizar` (el servidor no cambió). |

### Fase 60: monito de frente y de lado, puertas de verdad, sombras con la luz y cámara suave

| | |
| --- | --- |
| **Sin huecos** | Ya no se puede deslizar hasta un pedazo en blanco al final de la terraza (el fondo con paralaje se salía de la casa). |
| **Caminar sin vueltas** | Al ir a la izquierda, arriba o abajo el monito ya no da vueltas: el rebote de cada paso reemplazaba el volteo del dibujo; ahora el volteo va aparte (`scale`) y nada lo deshace. |
| **De frente y de lado** | Quieto te mira de frente (cabeza nueva en pixel, simétrica: dos ojitos con brillo, cejas, chapitas, boquita y todas las caritas: feliz, dormido, corazones, guiño, sorpresa, besito…; el pelo y los accesorios también de frente). Al caminar de lado gira a tres cuartos según hacia dónde va; hacia el fondo o hacia ti camina de frente. |
| **Tu dedo** | Al deslizar el dedo por la pantalla, su cabecita voltea hacia él (y los ojitos lo siguen); al soltarlo vuelve suave a verte de frente. Quieto, de vez en cuando mira a un ladito y al otro. |
| **Animaciones nuevas** | Caminar de lado con zancada y brazos que se balancean; de frente, las piernas suben y bajan por turnos; correr (si vas lejos) con más zancada, brazos doblados, inclinado y rebote más vivo; al llegar frena con un rebotito. |
| **Flechita** | Al tocar el piso aparece una flechita acostada en el suelo donde vas a llegar, apuntando hacia donde caminas. |
| **Paredes y puertas** | Hay pared entre todos los cuartos, también entre la casa y el jardín o la terraza (antes ahí no había y se atravesaba). Cada pared tiene su cara de lado junto a la esquina, su base en perspectiva y su puerta de lado (ya no de frente), que se abre cuando pasas. El monito ya no atraviesa paredes: para ir a otro cuarto camina a la puerta, la cruza y sigue. Las esquinas tienen sombrita en escalones. |
| **Sombras con la luz** | La sombra del monito sale del lado contrario a la lámpara prendida más cercana (o al sol, afuera de día) y se alarga mientras más de lado le pegue la luz. |
| **Luz ambiental** | Cada cuarto tiene su luz: cálida en la sala y la cocina, lila en la recámara, fresca en el baño; en la tarde afuera se pone naranja y de noche las lámparas calientan todo (en Equilibrado, Calidad y Ultra). |
| **Cámara suave** | Mientras tu monito camina, la vista lo sigue despacito y con tope de velocidad (nunca brinca); si mueves la vista con el dedo, la cámara te deja. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800 con dos cuentas: sin hueco al final, de frente quieto, de lado y volteado en todo el camino a la izquierda (sin vueltas), de frente hacia el fondo, correr, pasar por la puerta (y que se abra), paredes entre todos los cuartos, sombra con una lámpara, flechita al tocar el piso, cabecita que sigue el dedo y vuelve, cámara sin brincos y luz ambiental por cuarto; regresión de las fases 52 a 59. |
| **No probado en teléfonos de verdad** | Cómo se siente seguir el dedo mientras deslizas la vista en iPhone y Android, y el costo de la luz ambiental en un Android sencillo (si se calienta, usa Rendimiento: ahí no se dibuja). No hace falta `librito actualizar` (el servidor no cambió). |

### Fase 61: cuartos como cajitas 3D, luz de verdad y necesidades que se notan

| | |
| --- | --- |
| **Cuartos en 3D** | Cada cuarto de adentro es una cajita con profundidad: el piso va en perspectiva hacia el fondo y las paredes de los lados se ven de lado, con su tapiz en perspectiva, su zoclo y sombrita en las esquinas. Todo es un lienzo pixel por cuarto (`pintarCaja` en `texturas.js`), que se repinta sólo cuando cambias el tapiz o el piso. |
| **Perspectiva de verdad** | Monitos, muebles, lámparas, partículas, la flechita y el regalito se acomodan según qué tan al fondo están: al fondo se ven más chiquitos y hacia el centro, enfrente normales (`proyectar`/`desproyectar` en `cuartos.js`). Tocar el piso, arrastrar un mueble o cargar a tu monito usan la misma cuenta, así que todo queda justo bajo tu dedo. Los monitos también van por hondura: detrás del sillón, el sillón los tapa (hablando, su globito siempre se ve). |
| **Puertas nuevas** | La puerta está en la pared de su lado, en perspectiva, con marco, tableros y manija; al pasar se abre y se ve el otro cuarto oscurito. El monito camina a la puerta, la cruza y sigue. |
| **Luz de verdad** | Un mapa de luz por cuarto (`luces.js`), encima de todo: de día no hace nada; en la tarde oscurece un poquito; de noche oscurece de verdad y cada lámpara prendida (y el foco del techo, si la luz del cuarto está prendida) abre su charco de luz cálida, en escalones de pixel, sobre el piso, los muebles y los monitos. Con la luz del cuarto apagada, más oscuro. El cambio de día a noche es suave. En Máximo rendimiento se queda lo sencillo de antes. |
| **La zona prendida de noche** | Ya no se queda una zona iluminada de noche: era el tinte cálido nocturno de todos los cuartos y el rayo de la ventana, que seguía de noche. Ahora la noche sólo alumbra donde hay luz de verdad, y los conos amarillos dibujados de las lámparas ya no salen (la lámpara alumbra con el mapa de luz). |
| **Sombras** | Los muebles del piso tienen sombra en escalones que sale del lado contrario a la luz más cercana, igual que la del monito (de noche, también con el foco del techo). Motitas de polvo flotan en el aire de cada cuarto. |
| **Manos que ya no se traban** | Un gesto de juntos (manita, abrazo, besito, selfie…) interrumpido por otro gesto, por caminar o por comer ya no deja las manos pegadas: cada vez se suelta todo lo que tenía puesto (`_limpiarGestos`). |
| **Mensajes sin moverte** | Abrir la burbujita o mandar un mensaje ya no te lleva al cuarto de tu monito: la cámara se queda donde estabas. Si tu monito no está a la vista, la burbujita sale abajo al centro, en vez de quedar en un cuarto vacío. |
| **Necesidades que se notan** | Con sueño, ojitos cansados, la cabeza se le cae tantito, bosteza y camina más lento; sucio, manchitas, se ve deslavado y le sale un olorcito; con hambre le suena la pancita; con sed, una gotita; con ganas de ir al baño no se está quieto; aburrido suspira y se ve desganado (hambre, sed y aburrimiento le ponen la boquita triste). Al llenarse, se le quita solito. |
| **Acomodar libre, con choques** | Puedes poner las cosas en cualquier parte del piso, con su perspectiva. Si sueltas un mueble encima de otro, se recorre poquito al lugar libre más cercano (o un pasito al frente); si no cabe, se queda donde lo pusiste. Lo que va encima de las mesas sigue subiéndose. |
| **Arreglos** | La tele y la lámpara desaparecían al achicarse con la perspectiva (el filtro pixel perdía su puntito de muestra): ya no. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800 con dos cuentas: cajita 3D en cada cuarto, más chiquito al fondo, tocar el piso y llegar justo ahí, arrastrar un mueble bajo el dedo, de día sin oscurecer, de noche con la lámpara alumbrando y sin zona prendida, luz apagada más oscura, manos que se sueltan, mensajes sin mover la cámara, las seis necesidades con su carita y su animación, más lento con sueño y choques al acomodar; regresión de las fases 52 a 60. |
| **No probado en teléfonos de verdad** | Cómo se ve la cajita 3D y el mapa de luz en pantallas reales de iPhone y Android, y cuánto cuesta en un Android sencillo (si se calienta, usa Rendimiento). Tu amorcito no ve todavía las necesidades de tu monito (son de cada quien, en tu teléfono). No hace falta `librito actualizar` (el servidor no cambió). |

### Fase 62: paredes que encajan, afuera con sol, el monito que mira tu dedo e iconos nuevos

| | |
| --- | --- |
| **La ciudad ya no corta el estudio** | El cielo y la ciudad de la terraza (más anchos por el paralaje) se pintaban encima del estudio en un bloque enorme. Ahora lo de afuera se queda dentro de su cuarto (`clip-path`). |
| **Paredes y puertas que encajan** | Entre cuarto y cuarto ya no se forma una V con los dos pisos: cada cajita termina un poquito antes de la orilla (`FRENTE_3D`) y ahí queda el corte de la pared, como en una casita de muñecas, de arriba abajo y encima de los monitos (al cruzar la puerta pasan por detrás). Las puertas de la pared de su lado son más altas que el monito y más anchas, con marco claro, orilla, tableros hundidos, manija y rendija; abiertas se ve el pasillo oscurito. El estilo y lo que hay en cada cuarto es lo mismo. |
| **Afuera con sol** | En el jardín y la terraza, de día siempre se ve con todo el sol (antes, si se apagaba el interruptor de afuera, se veía opaco como un cuarto); ese interruptor sólo apaga los faroles. |
| **Sombras al sol** | Afuera de día, los árboles, bancas y demás cosas tienen sombra larga hacia el lado contrario al sol (más larga en la tarde y sin sombra si se nubla), sin salirse de su lugar. |
| **Ciudad con profundidad** | La ciudad tiene una capa más de torres hasta atrás, perdidas en la neblina, y cada capa más cerca se ve más nítida, con neblina entre una y otra. |
| **Mirar tu dedo** | Si dejas el dedo presionado (quieto un ratito), la cámara ya no se mueve y tu monito sigue tu dedo con la cabecita y los ojitos; al soltarlo vuelve a verte de frente y no se pone a caminar. |
| **Ya no se queda flotando** | Con ganas de ir al baño, su animación de «no me estoy quieto» le ganaba a las de los gestos, el columpio y cuando lo cargas (por eso a veces se quedaba como flotando sin responder). Ahora va en otra capa y no pisa nada. |
| **Sin el cuadrito de los cuartos** | Ya no está el botoncito de la casita para ir a los cuartos: te mueves deslizando o caminando. |
| **Iconos nuevos** | Todos los iconitos de la casita (arriba, abajo, menús y necesidades) tienen una bolita pastel de color detrás, como sticker: rosa en mensajes, lila en vestir, menta en acomodar, celeste en pantalla completa… |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800 con dos cuentas: corte de pared entre los seis pares de cuartos y sin la V, la terraza sin salirse sobre el estudio, afuera de día sin oscurecer aunque se apague el interruptor, sombras al sol, dedo presionado sin mover la cámara (y al soltar no camina), gestos y cargarlo con ganas de ir al baño, sin cuadrito de cuartos e iconos nuevos; regresión de las fases 52 a 61. |
| **No probado en teléfonos de verdad** | Cómo se siente el dedo presionado en iPhone (Safari) y Android reales y si la vista se queda quieta igual que en la prueba. No hace falta `librito actualizar` (el servidor no cambió). |

### Fase 63: un cuarto a la vez, puertas de verdad, caminos que rodean los muebles y luz WebGL 2

| | |
| --- | --- |
| **Un cuarto a la vez** | Ya no se ven dos cuartos juntos ni se puede deslizar al de al lado: la vista muestra sólo el cuarto donde estás (`vistaCuarto`). Para ir a otro, tu monito tiene que pasar por una puerta. |
| **Puertas en varias paredes** | Cada cuarto tiene puertas en la pared del fondo (con marco, hoja de dos tableros, manija, umbral y un letrerito con el iconito del cuarto al que llevan) y en las paredes de los lados. Al tocar una, tu monito camina hasta ella, la abre (la del fondo gira en 3D; la de lado se abre en pasitos), entra, la vista cambia con un círculo que se cierra y se abre (como en las caricaturas) y sale por la puerta del otro cuarto, que se cierra atrás de él. Si tocas un lugar de otro cuarto, busca solito por qué puertas pasar. |
| **Puertas que tú eliges** | En Acomodar, toca una puerta para escoger a qué cuarto lleva (o quitarla, si el cuarto tiene otra). Se guarda para los dos. La puerta del jardín también se puede cambiar. |
| **Caminos que rodean los muebles** | Cada mueble del piso ocupa su lugar (su «huella»). Tu monito busca la ruta más corta rodeándolos (A* en una rejilla de cuadritos de 12) y la «estira» para caminar derechito, sin zigzag. Si tocas encima de un mueble, va al lugar libre más cercano; nunca atraviesa nada. Pasa por delante o por detrás de las cosas según lo hondo. |
| **De espaldas, de frente y de lado** | Al ir hacia el fondo se ve de espaldas (pelo, orejas y accesorios por detrás); hacia el frente, de frente; a los lados, de lado. Voltea suave, frena despacito al llegar y tiene su sombrita pegada a los pies (ya no se ve flotando). |
| **Luz con WebGL 2 en todos los modos** | La capa de luz va con WebGL 2 en todos los modos gráficos, también en Ultra; lo que cambia según el modo es la resolución y cada cuánto se repinta. Ahora la luz sólo abre la oscuridad (ya no suma blanco): sin destellos ni manchas blancas, con escalones suaves (pixel) y cambios lentos. Los relámpagos y el brillo de la lluvia son más suaves. |
| **Iconos translúcidos** | Los iconitos tienen el trazo más fino, un fondito translúcido del mismo color y un brillito, todos con el mismo estilo y sin colores chillones. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800 con dos cuentas: un solo cuarto a la vez, cruzar por puertas del fondo y de lado, ruta por varias puertas, configurar y quitar una puerta (se guarda), rodear muebles, de espaldas al ir al fondo, sombrita de contacto, WebGL 2 en los cinco modos y sin destellos; regresión de las fases 52 a 62. |
| **No probado en teléfonos de verdad** | El círculo de transición, el giro 3D de las puertas y cuánto gasta la luz WebGL 2 en teléfonos sencillos (iPhone y Android reales). No hace falta `librito actualizar` (el servidor no cambió). |

### Fase 64: el patio grande, objetos que giran, gravedad, hojitas y limpieza

| | |
| --- | --- |
| **El patio grande** | El jardín ahora es un patio para explorar (`exterior.js`, `patio.js`): mide como tres cuartos de largo y también es hondo, así que se recorre para los lados y para abajo. Tiene zonas unidas por caminitos: la entrada con su porche y la plaza con la fuente de los deseos, el jardín de flores con su estanque (y nenúfares), el huerto con sus árboles frutales y sus surcos, el río con su puente (y unas piedritas para cruzar por otro lado) y el prado de abajo. |
| **Límites naturales** | A la izquierda y abajo hay matorrales con espinas; a la derecha, un barranco; atrás, el seto, la cerca y la casa. No se pisan (la navegación los rodea y busca otras rutas) ni se puede acomodar ahí. |
| **La fachada y su puerta** | La casa tiene su fachada de verdad (techo de tejitas, paredes de tablitas, ventanas con postigos y jardinera, toldito, faroles y hortensias) y su puerta lleva a la sala. De noche se prenden las ventanas y los faroles alumbran. |
| **Pixel art de verdad** | El terreno, el paisaje (cielo con nubes, montañas, lomas, bosque y cerca), la fachada y el escenario se dibujan pixel por pixel, con su paleta, su tramado, sus orillas y su contornito (no es un filtro encima). El terreno se dibuja en pedacitos al entrar, sin trabar la pantalla. |
| **Explorar con el dedo** | En el patio deslizas el dedo para ver hacia donde quieras (también para arriba y abajo) y tocas para que tu monito vaya. Si mandas a tu monito lejos, la cámara lo sigue; si mueves la cámara tú, ya no regresa sola. El botoncito de abajo a la derecha (con la mirilla) lo vuelve a enfocar y la cámara lo sigue otra vez. Con el mouse, arrastrar el piso mueve la cámara. |
| **Sin tirones** | El fondo ya no se recorre con el paralaje al deslizar (eso daba los tironcitos): todo se mueve junto, estable. |
| **Acomodar con límites** | Al acomodar, lo que no se puede acomodar se ve en naranja: adentro, la franja de enfrente del piso (es para caminar); en el patio, los caminos, el agua, las orillas, las espinas, el barranco y alrededor del escenario. Si sueltas algo ahí, se recorre al lugar permitido más cercano. |
| **Lugares imposibles y gravedad** | Lo de la pared sólo se cuelga donde hay pared (adentro, la de atrás; en el patio, la fachada). En el cielo no se sostiene: se cae y queda tirado en el piso. Lo que sueltas en el aire cae al mueble de abajo o al piso. Según de qué tan alto cayó: se despostilla (con rajaditas), se rompe (inclinado, con un pedazo menos; se queda de adorno y ya no se usa) o, de muy alto, se hace pedacitos (se puede deshacer). Lo blandito (cojines, peluches, mascotas, alfombras…) no se rompe. Lo dañado se arregla con el botón de la llave. |
| **Girar las cosas** | Con el botón de girar: un toque gira 45°, y si lo arrastras de lado gira libre (de 15 en 15). Cada cosa se vuelve un bloquecito de vóxeles pixel (`girar.js`): de lado se le ven los costados, de espaldas su espalda; los asientos tienen respaldo y asiento, y las lámparas y plantas son redonditas. Su huella en el piso también gira (la navegación la rodea). |
| **Sentarse según el mueble** | Si el sillón o la silla está girada, el asiento gira con ella y tu monito se sienta mirando hacia donde mira el mueble (de lado o de espaldas). |
| **Árboles vivos y hojitas** | Los árboles se mecen (más con viento) y sueltan hojitas que caen meciéndose y se juntan en el piso (los cerezos, pétalos). Adentro sale polvito (pelusitas) de vez en cuando. Los dos ven las mismas: sale de una semilla, y sólo se guarda cuándo se barrió (`suciedad.js`). Al tocar un árbol tu monito lo sacude; los frutales te dan manzana o naranja. |
| **Limpieza** | Categoría nueva «Limpieza»: escoba, rastrillo, trapeador con cubeta, aspiradora, plumero, regadera, cubeta con jabón y bote del patio. Tocas la herramienta y tu monito la agarra; luego tocas el piso y va a barrer, trapear o aspirar ahí (las hojitas y el polvito de alrededor desaparecen). El plumero sacude los muebles y la regadera riega las plantas (las flores crecen). El trapeador y la aspiradora son para adentro. |
| **Más cosas** | Siete árboles pixel (cerezo, roble, pino, abedul, sauce, manzano y naranjo) y decoración nueva: gnomo, jardinera con flores, rehilete que gira, lucecitas del jardín, carretilla con flores, monstera y macramé. |
| **Monitos más naturales** | La cabecita sigue el paso, se inclinan un poquito al caminar de lado, al arrancar hay un apachurradito de impulso y, quietos, cambian el peso de un pie al otro. |
| **La casita de antes** | Las cositas de entrada del jardín chiquito se mudan solas a su lugar en el patio (si no las habías movido); la «Puerta de la casa» de entrada se quita (ya está la de la fachada) y lo que quedó sobre las espinas o un camino se recorre al pasto más cercano. Sale igual en los dos teléfonos. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800 con dos cuentas: salir al patio por la puerta y por la fachada, caminar hasta el prado por el puente sin pisar agua ni espinas, cruzar por las piedritas, la cámara que sigue hacia abajo, que se suelta al deslizar y el botón para enfocar, la franja naranja, recorrerse si lo sueltas en lo naranja, caer y dañarse según la altura, arreglar, lo de la pared tirado en el piso y vuelto a colgar, girar (vista y huella), sentarse de lado en un sillón girado, barrer hojitas (y que el otro lo vea), trapear el polvito por zonas y las cosas nuevas; regresión de las fases 52 a 63. |
| **No probado en teléfonos de verdad** | Cómo se siente deslizar el patio en iPhone y Android reales, el tiempo que tarda en dibujarse el terreno en un teléfono sencillo y la vista del monito sentado de lado. Los muebles de siempre conservan su dibujo (con el estilo pixel); los girados, los árboles y el escenario sí son pixel de verdad. No hace falta `librito actualizar` (el servidor no cambió). |

### Fase 65: girar sin perder animaciones, sentarse de verdad, escoba física, árboles grandes, viento y agua

| | |
| --- | --- |
| **Girar sin perder la animación** | Al girar una cosa, lo que no se mueve se convierte en su vista 3D pixel y lo que se mueve (la tele con su programa, la lámpara, la pecera…) sigue vivo en una capa alineada con el frente girado (`girar.js`). De lado o de espaldas, esa capa va detrás del cuerpo: se asoma sólo lo que sobresale (una flamita, unas hojas) y una pantalla queda tapada por el mueble, como en la vida real. Lo que se mueve casi entero (un columpio) no se gira, para no romperlo, y te lo dice. |
| **Formas más precisas** | La vista girada ya no es un bloque: se cruza la silueta de frente con la de lado (un casco visual), así una mesa de lado muestra sus patas y un sillón su respaldo atrás. Lo delgado queda delgado: la pantalla de la tele, el espejo del tocador, la consola, el atril del piano y la llave del fregadero; el tanque del excusado va atrás; la mesa redonda tiene su hondura de verdad. Al voltear una cosa girada, se voltea sobre su base. |
| **Colisiones con la forma real** | Lo que estorba en el piso se mide del dibujo (lo que de verdad toca el piso), no del ancho de todo el dibujo: una lámpara o un perchero ya no tapan un pasillo entero, y lo que cuelga o flota no estorba. La rejilla de caminar es más fina y, si tu monito queda encerrado, primero sale al lugar libre más cercano y luego busca su ruta. Al acomodar se usan las mismas huellas: una maceta cabe junto al sillón, pero dos cosas nunca se enciman. |
| **Sentarse de verdad** | Tu monito llega por el lado hacia donde mira el asiento, se voltea de espaldas a él y se sienta bajando con su apachurradito; al pararse sube y se baja del asiento al lugar de donde llegó. De frente se sienta de frente; si el sillón está girado de lado, se sienta de lado (las piernas dobladas hacia enfrente, los brazos descansando); de espaldas queda detrás del respaldo y sólo se le ve la cabeza. |
| **Estatura** | En el vestidor hay «Estatura» para cada uno (más bajito, bajito, normal, alto, más alto). Crece o se achica parejo (no se estira), y al sentarse la cadera queda en el asiento. Se guarda en la casa: tu amorcito te ve igual. |
| **El pelo en su lugar** | El pelo de atrás va pegado a la cabeza: cuando la cabeza sigue tu dedo, cabecea al caminar o se duerme, el pelo se mueve igualito (de frente, de lado y de espaldas). |
| **La escoba de su tamaño** | La escoba y el rastrillo se traen de su tamaño (del piso a arriba del hombro): el brazo se abre tantito, el palo pasa por la mano y las cerdas tocan el piso. Al caminar se llevan casi derechitos; al barrer, la escoba va de lado a lado con los dos brazos y el cuerpo. |
| **La escoba es una cosa de verdad** | Al soltarla (o al sentarte con ella) no desaparece: se recarga en el mueble de junto, inclinada lo justo para que la punta toque su orilla y sin meterse en él; si estás junto a la pared, se recarga en la pared; si no hay nada, cae acostada en el piso (se pasa por encima). Al acomodarla en el editor pasa lo mismo, porque una escoba no se para solita. Se vuelve a agarrar tocándola, y tu amorcito la ve igual. |
| **Árboles grandes** | Los árboles del patio son dos a tres veces más altos que los monitos (y los del catálogo, un poco menos para que quepan en la terraza), con troncos más gruesos. El pino se rehízo: punta en pico y cinco pisos de ramas con su orilla de agujitas. Si tu monito o tu amorcito pasan detrás de un árbol, su copa se hace transparente para que no se pierdan. |
| **Viento** | Un solo viento para todo lo de afuera (`viento.js`): su fuerza depende del clima (brisita con sol, fuerte con tormenta) y cambia solita, con ráfagas de vez en cuando, sin repetirse igual. Cada árbol se mece a su ritmo y con su peso (el pino casi no, el sauce mucho), los arbustos también, y en las ráfagas se sueltan más hojitas. |
| **Agua de verdad** | El río y el estanque se mueven (`agua.js`): lo hondo es más oscuro, se refleja el cielo del color de la hora (y más mientras más lejos), toda el agua ondula suavecito (en escaloncitos de color, como pixel), corren olitas con la corriente (más con viento), hay brillitos, espuma en la orilla que va y viene, la arena mojada que se oscurece cuando llega la olita y la sombrita del puente y las piedras. En el estanque hay nenúfares que se mecen. Sólo pinta el agua: el puente, las piedritas y la orilla se quedan como están. |
| **Rendimiento** | El viento y el agua van en un solo ciclo, sólo afuera y sólo con lo que se ve (el agua, a ~12 cuadros por segundo). Con el procesador 4 veces más lento, cada cuadro tarda ~2 ms (el más lento ~8 ms). Con «menos movimiento» o los gráficos al mínimo, todo se queda quieto. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800 con dos cuentas: 34 cosas giradas a 45°, 90°, 180° y 300° con su capa viva y animaciones corriendo; sentarse en un sillón girado 0°, 90°, 180° y 270° (lado de llegada, pose, de qué lado mira, detrás del respaldo) y pararse a un lugar libre; estatura de los dos vista desde los dos teléfonos; el pelo con la cabeza; agarrar la escoba (se quita de donde estaba), su tamaño en la mano, barrer, soltarla junto al sillón, junto a la pared y en medio, verla igual desde el otro teléfono y volver a recogerla; el viento con su variación; la copa transparente; el agua que cambia sin pintar el puente ni el pasto. Y toda la regresión de las fases 52 a 64. |
| **No probado en teléfonos de verdad** | Cómo se ven en iPhone y Android reales el agua y el viento (y si calientan el teléfono en uno sencillo), el tamaño de los árboles en una pantalla chica y la escoba en la mano con todos los peinados y ropas. |

### Fase 66: el monito de bulto (360°) para sentarse y acostarse en todo, lluvia sólo afuera, viento calmado y todo en pixel

| | |
| --- | --- |
| **El monito de bulto** | Para sentarse, acostarse, bañarse y columpiarse, el monito se vuelve de bulto (`monito3d.js`): sale del mismo dibujo pixel de siempre, con su ropa, su peinado y su carita. La cabeza cruza su vista de frente con la de lado y se pinta con la carita de frente, el perfil de lado y la nuca de espaldas; el cuerpo, los brazos y las piernas son bloquecitos con su grosor. Cada cuadrito del dibujo es un cubito, así que sigue siendo pixel art. |
| **Según cómo esté el mueble** | Se dibuja con la misma vista que los muebles girados, en cualquier ángulo: si el sillón está de lado, se sienta de lado; en diagonal, en diagonal; de espaldas, queda detrás del respaldo. En la cama girada se acuesta a lo largo de la cama, con la cabeza del lado de la cabecera. Funciona en todo lo que tiene lugar: sillones, sillas, sofá, banca, mesa de picnic (de lado, viendo la mesa), excusado, puff, cojín, fuerte de cobijas, cama, camastro, hamaca, tina, alberca y el columpio. |
| **Nada se atraviesa ni flota** | El monito va adentro del dibujo del mueble. Lo que el mueble tiene más cerca (un descansabrazos, el respaldo de una silla vista de espaldas, la orilla de la tina) lo tapa pixel por pixel, y lo de atrás queda atrás. El asiento y el colchón se miden del mueble: la cadera queda sobre el asiento, la espalda pegada al respaldo, y acostado se hunde tantito en la almohada. |
| **Poses de verdad** | Tiene cadera, rodillas y hombros. Sentado: muslos al frente, canillas abajo y manos en las piernas. Acostado: de ladito, con las rodillas tantito dobladas. En la tina: sentados a lo largo, frente a frente, con las piernas estiradas y los brazos en la orilla. Al estar sentado o acostado respira despacito, y en el columpio se mece con el columpio. |
| **Transiciones en cuadritos** | Al sentarse, se agacha y se sienta; al acostarse, se sienta en la orilla y se va acostando; al pararse, se agacha y se levanta. Son cuadritos intermedios, como una animación pixel, y cada uno se dibuja en unos 2 a 7 ms. Tu amorcito te ve igual. Si cambias de ropa o de estatura sentado, se vuelve a dibujar con lo nuevo. |
| **Cocinar mirando la estufa** | Si la estufa o el asador están girados, tu monito cocina de cara a ellos (de lado o del otro lado). |
| **No llueve adentro** | Desde que se ve un cuarto a la vez, la lluvia se calculaba como si siempre estuvieras en el jardín y caía encima de la sala. Ahora sólo cae en el cuarto de afuera que se ve, y en el patio cubre todo lo hondo del mapa. Además se quitaron las rayitas lisas de lluvia de la capa WebGL: la lluvia son sólo las gotitas pixel. |
| **Viento calmado** | Con sol es una brisita lenta (casi sin ráfagas); con lluvia, viento normal; con tormenta, fuerte. Los árboles se mecen despacio (un vaivén de 8 a 16 segundos), y las olitas del agua también van más despacio. |
| **Todo en pixel** | Las sombritas de las cosas son pixel, del ancho de su base (antes eran óvalos borrosos). Las cosas giradas traen su sombra dibujada con la forma de su base girada. Se quitó la viñeta lisa de la pantalla y la de la capa WebGL; el cono de luz de la lámpara del techo es de escaloncitos pixel con trama, y las luciérnagas son cuadritos. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800 con dos cuentas: sentarse en un sillón girado a 0°, 45°, 90°, 180° y 270° (de bulto, adentro del sillón, con el de siempre escondido) y pararse (vuelve el de siempre). Acostarse en la cama girada a 30°, y tu amorcito lo ve igual. Hamaca, columpio, tina a 90°, silla a 135°, sofá a 315°, excusado a 90° y banca a 200°. Que no llueva en la sala con tormenta (y sí en la terraza), sin rayitas lisas. El viento según el clima, las sombras pixel, la sombra de lo girado y la viñeta. Y toda la regresión de las fases 52 a 65. |
| **No probado en teléfonos de verdad** | Cómo se ve el monito de bulto con cada peinado y cada ropa (los peinados que salen mucho a los lados, como las coletas, pueden recortarse un poquito de lado), y cuánto tarda la primera vez que se sienta en un teléfono sencillo (se prepara el modelo una vez por ropa). |

### Fase 67: monitos 360 más bonitos, caritas, todo en pixel, recolectar en el patio y vida propia

| | |
| --- | --- |
| **Cabezas pixel por dirección** | El monito de bulto ya no tiene la cabeza de cubitos (se deformaba como bloque). Ahora la cabeza es el mismo dibujo pixel del monito de siempre, visto desde donde toque: de frente, de tres cuartos, de tres cuartos de espaldas y de espaldas (las demás, en espejo). Así la carita se ve completa y bonita, y el cabello (fleco, coletas, moños) se ve como es desde cada lado. Va pegada al cuello y gira con él cuando se acuesta. |
| **Cuerpo redondeado** | El torso y las piernas tienen las esquinas recortadas y todo lleva su contorno oscuro, como el pixel art del resto: ya no se ven como cajas. |
| **Caritas** | Sentado o acostado, el monito parpadea solito cada pocos segundos y de vez en cuando sonríe (más seguido si tu amorcito está cerquita). Dormido cierra los ojitos; en la tina y en el columpio, carita feliz. |
| **Sentarse más suave** | Al sentarse pasa por tres cuadritos (se agacha, va bajando y se sienta) en lugar de dos. |
| **Todos los muebles en pixel** | Los sillones y los demás muebles se veían con orillas lisas. Ahora cada mueble se dibuja como imagen pixel de verdad (cuadritos de 4, con el color que más tiene cada cuadrito, las líneas oscuras respetadas y su contorno) y encima queda sólo lo que se mueve (la tele prendida, las llamitas, el agua…), así que sigue funcionando todo igual. Las mascotas se quedan como estaban. |
| **Recolectar en el patio** | Como en una granjita: en el patio hay zarzas de frambuesas y moras, hongos bajo los árboles, flores en el pasto y piñas bajo los pinos (`recolectar.js`). Tocas una, tu monito camina, se agacha y las recoge; las cositas saltan a la canasta (el botoncito de abajo a la derecha, con su número). Las zarzas se quedan sin bayas y vuelven a dar en unas horas (cada cosa a su tiempo); si tocas una vacía te dice cuándo vuelve. La canasta y el patio son de los dos: tu amorcito ve lo mismo. |
| **La canasta** | Ahí ves lo que llevan recogido. Las bayas y los hongos se pueden comer (quitan hambre); cualquier cosa la puedes tomar «A la mano» para regalarla o dejarla donde quieras. |
| **Vida propia** | Cuando tu amorcito no está conectado, su monito ya no se queda congelado y transparente: vive solito en tu pantalla (sin mandar nada). Camina por el cuarto donde se quedó, se sienta en lo que esté libre, de noche se va a dormir si hay cama, y si te le acercas voltea, te saluda y se pone contento. En cuanto tu amorcito vuelve, su monito regresa a donde de verdad está (`vida.js`). |
| **Se sonríen** | Si los dos monitos están cerquita, de vez en cuando se sonríen y les salen corazoncitos. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800 con dos cuentas: los 10 muebles de la sala en pixel; sentarse de bulto en un sillón girado 90° con parpadeo; cabezas en 4 vistas con caritas normal, feliz y dormido; recoger una zarza (2 frambuesas a la canasta, zarza vacía, aviso de cuándo vuelve, tu amorcito la ve vacía), «Comer» y «A la mano»; y con la otra cuenta desconectada, su monito camina solito. Sin errores en la página. Más la regresión de las fases 52 a 66. |
| **No probado en teléfonos de verdad** | Cómo se ven las cabezas de cada peinado desde cada ángulo en una pantalla real, qué tan rápido se dibujan los muebles en pixel la primera vez en un teléfono lento (se hacen de uno en uno y se guardan), y la vida propia durante mucho rato. No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 68: muebles y adornos en pixel de verdad, cositas encima de los muebles, física de las cosas y un mundo más tranquilo

| | |
| --- | --- |
| **Pixel art de verdad** | Los muebles y adornos nuevos se dibujan cuadrito por cuadrito (`catalogo/pixel.js`): 1 cuadrito = 4 del mundo, la misma rejilla del monito y de los demás muebles, con una paleta común (maderas miel y nogal, latón, metal, telas, vidrio, plantas, fuego) y sombreado a mano (luz arriba a la izquierda). Lo que se mueve va en cuadros que se turnan, como en los juegos de antes: la flama de la estufa, el péndulo del reloj, las velas, los foquitos de la rocola, la nieve de la bola, la arena del reloj, la bailarina de la cajita, la patita del gatito de la suerte, el pajarito del reloj cucú. |
| **Muebles nuevos** (`catalogo/finos.js`) | Reloj de péndulo, estufa de leña, rocola, estante de madera (4 niveles), vitrina con platos, mueble bajito, sofá antiguo y sillón orejero capitoneados (de varios colores), silla de madera, mesita con mantel, lámpara de pie con flecos, candelabro, perchero con sombrero y bufanda, ficus, reloj cucú, cuadro del campo, repisa de madera y tapete de rayas. |
| **Adornitos** (categoría nueva) | Vaso de agua, vaso de jugo, copa, jarrón con tulipanes, lámpara de mesa, lamparita de hongo, libro abierto, libros con sujetalibros, suculenta, bonsái, gatito de la suerte, bola de nieve, reloj de arena, cajita de música, robotito, vela en frasco, carrito, cubo de colores y plato de talavera. Son chiquitos, se llevan con el dedo y se ponen encima de mesitas, escritorios, repisas y en cada nivel del estante. |
| **Girar 360° sin perder lo que se mueve** | Al girarlos se ven desde su ángulo y siguen animados. Cada cosa dice su forma por dentro para girar bien: lo redondo (lámparas, vasos, jarrones, la mesita) es redondo, lo que es caja es caja y lo delgado (el tubo de la estufa, las velas, las patitas) sigue delgado. |
| **Lo que se mueve ya no queda tapado** | Desde la Fase 67 la imagen pixel de cada mueble se pintaba encima de su capa viva y tapaba lo que se mueve dentro de la silueta (el fuego de la chimenea, los peces, la tele). Ya va encima. |
| **Mejor pixel** | El filtro pixel usa la misma rejilla que los muebles, un cuadrito por muestra (antes se engordaban y mezclaban los colores) y colores en escalones. Los muebles de antes, al pasarlos a pixel, llevan sus líneas entre piezas, luz arriba y sombrita abajo. |
| **Vidrio que se rompe** | Lo de vidrio y la talavera se rompen si se caen: quedan pedacitos en el piso (y un charquito si traían agua o jugo). Los pedacitos se barren con la escoba (o se aspiran); el charquito se seca solo en unos minutos. Si tu monito llega cerca de los vidrios, te avisa. Tu amorcito ve lo mismo. |
| **Patear lo chiquito** | Lo chiquito que se carga ya no estorba al caminar: si tu monito pasa por encima, lo patea y rueda un poquito. Trotando, lo de vidrio se rompe y lo alto se cae de lado. |
| **¡Pum! contra la pared** | Si tocas la pared desde lejos, tu monito se avienta corriendo contra ella: se cimbra el cuarto, lo colgado se queda chueco (y si ya estaba chueco, se cae), lo de encima de los muebles cerquita se tambalea y a veces se cae (lo frágil se rompe) y las sillas, lámparas y percheros cerca se van de lado. |
| **Levantar lo caído** | Tocas lo que se cayó o quedó chueco y tu monito va, se agacha y lo pone donde estaba (lo del estante vuelve a su nivel; lo colgado, derechito en su lugar). Si quieres sentarte en una silla caída, primero la levanta. |
| **A paso de verdad** | Caminar ya no es más rápido mientras más lejos tocas: camina parejo (168 del mundo por segundo) y en los viajes largos trota (246); antes llegaba a correr a 520 y a ratos a 800. Cambiar de cuarto ya no lo hace correr. Al llegar frena suave en los últimos pasitos, sin el jaloncito de antes. Los pasos suenan al ritmo de sus piernas. |
| **Agua y viento tranquilos** | Se encontró por qué temblaban rapidísimo: el movimiento multiplicaba la hora entera por algo que cambia con el viento, y en cada cuadro la fase brincaba. Ahora cada uno lleva su propia fase que avanza poquito a poquito. Además, el viento es más suave (con sol casi nada), el agua corre mansita, la fuente y la alberca van más despacio, y el agua no se vuelve a pintar si no cambió nada. |
| **A su tiempo en los dos teléfonos** | Lo que tu monito hace al llegar (empujar el columpio, abrazar, chocarlas) se calculaba con el primer tramo del camino y en el teléfono de tu amorcito pasaba antes de que llegara. Ahora se espera a que llegue al final de todo el camino. |
| **El mundo sigue vivo aunque no lo toques** | El ahorro de la Fase 37 congelaba todo lo que se repite tras 15 segundos sin tocar la pantalla, y eso incluía la casita (flamas, péndulos, el respirar de los monitos). Ahora la casita sigue viva; sólo se aquieta si el aparato de verdad sufre (modo ahorro). |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800 con dos cuentas: la categoría «Adornitos» y los 37 objetos nuevos en pixel; cositas encima del estante (4 niveles) y de la mesita; la flama, el péndulo y las velas en cuadros encima de su dibujo (y apagadas no salen); la rocola y el sillón girados con su animación; un vaso que se cae y se rompe (pedacitos y charquito, que tu amorcito también ve) y se barre con la escoba; patear un cubito caminando y romper un vaso trotando; el choque contra la pared (se caen cositas del estante y la silla se va de lado), levantar la silla y regresar lo caído a su nivel; un viaje largo en el jardín a paso de verdad; viento y agua despacio y el filtro pixel alineado. Más la regresión de las fases 52 a 67. |
| **No probado en teléfonos de verdad** | Cómo se ven los muebles nuevos en una pantalla real, qué tan rápido se dibujan la primera vez en un teléfono lento, cuánta pila gasta que la casita siga viva sin tocarla, y si el trote del jardín se siente bien con el dedo. No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 69: muchos adornos más, organizador con puertitas, «Acomodar» nuevo, caminar con rodillas y un cielo más lindo

| | |
| --- | --- |
| **Adornos y plantas nuevas** (`catalogo/finos2.js`) | 33 cositas más en pixel de verdad: helecho colgante, sansevieria, palmera, orquídea, lavanda, cactus con flor, pothos, lámpara colgante, farolito, lámpara de papel, espejo redondo, reloj de pared (con segundero), guirnalda de foquitos, cuadros del gatito y del bodegón, corona de flores, canasta de mimbre, escalera con mantas, biombo, banquito tapizado (para dos), paragüero, maletas, frutero, taza de café (con vapor), perfumes, joyero, dinosaurio, caracolas, difusor, cámara de fotos, máquina de escribir y portavelas. |
| **Sin girar lo que no tiene caso** | Lo chiquito, los adornitos y las plantas (redondas por todos lados) ya no traen el botón de girar; los muebles sí. |
| **Vasos de tamaño real** | El vaso, el vaso de jugo, la copa, el jarrón de vidrio, la lámpara de mesa, la bola de nieve, el reloj de arena y la vela se encogieron a su tamaño de verdad: un vaso ya es más bajito que una suculenta. |
| **Organizador con puertitas** | Un mueble nuevo con seis huecos. Al tocarlo sus puertitas se abren girando sobre sus bisagras (y se cierran igual) y sale una hojita con lo que tiene. En «Acomodar», suelta una cosita chiquita encima y se guarda en el siguiente hueco libre: se ve adentro, paradita en su repisa. Desde la hojita tocas una cosa para sacarla (queda en el piso, enfrentito), «Ordenar» las junta por tipo sin huecos y «Cerrar puertitas» lo cierra. Lleno, te avisa. Tu amorcito ve lo mismo. |
| **«Acomodar» nuevo** | (Las miniaturas se preparan sólo con el cajón abierto, para que la casita arranque ligerita.) Ahora es como una tiendita: buscador (sin importar acentos; lo que escribes siempre se muestra como texto), categorías en chips con su dibujito pixel y su color, tarjetas con la imagen pixel nítida de cada cosa (se cargan conforme se ven) y etiquetas de lo que se puede: «360°» (se gira), «Encima» (va sobre mesas y estantes) y «Nuevo». El asa lo agranda a cuadrícula para ver todo (la casita no cambia de zoom); tocar una cosa la pone y el cajón se hace chiquito para que la veas. Chiquito, se sigue arrastrando hacia arriba para soltarla donde quieras; en la compu, la ruedita del mouse desliza las tiras de lado. |
| **Sin franja de «sólo caminar»** | Se quitó la franja del frente de cada cuarto: se puede acomodar hasta la orilla. En el patio, el porche también se puede decorar. |
| **La imagen pixel ya se ve** | La regla que volvía transparente lo quieto del dibujo (para que se viera la imagen pixel de abajo) nunca aplicaba: `[class] *` atrapaba a todo porque el mueble mismo tiene clase. Ahora el juego marca lo quieto una sola vez, cuando la imagen está lista (`data-q`), y lo que va encima de algo vivo (los barrotes de la ventana sobre el cielo) se queda en el dibujo para no taparse. Los muebles de antes ahora sí se ven con sus líneas y su sombreado pixel. (Se intentó primero con `:has()` en el CSS, pero cada cambio en la casa recalculaba todos los dibujos: 11 tirones de más de 100 ms en unos segundos, y el juego se ponía solo en ahorro; marcándolo una vez, cero.) |
| **Caminar con rodillas y codos** | Las piernitas ya tenían muslo y canilla, pero la rodilla nunca se doblaba. Ahora un paso es de verdad: el pie pisa casi derecho, recibe el peso doblándose tantito, empuja hacia atrás y, al despegar, la rodilla se dobla para que pase sin arrastrarse. Los brazos van al revés de las piernas con el codo doblado al ir adelante (los bracitos ahora son brazo y antebrazo), el cuerpo baja al pisar y sube al pasar, y el pelo sigue un poquito después. Corriendo: zancada larga, la rodilla de atrás se dobla mucho y los brazos bombean. De frente, la pierna que da el paso sube y se dobla hacia ti. Al saludar se mueve la manita. Lo que carga en la mano no se mueve de su lugar. |
| **Sol y luna nuevos** | El sol tiene su degradado a mano, su brillito, un halo de cuadritos que se desvanece y rayos que destellan (dos juegos que se turnan, sin agrandar el pixel). En la tarde es más grande y naranja, con las franjas de atardecer de los juegos retro. La luna tiene cráteres con su orilla y su luz, la fase de la luna de hoy (calculada con el mes lunar; nunca casi oscura del todo) y la parte en sombra se ve tenue. También en el patio grande. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800 con dos cuentas: abrir y cerrar el organizador, guardar cuatro cositas soltándolas encima (y verlas adentro), que tu amorcito lo vea, sacar una, ordenar y cerrar; el cajón nuevo (buscador, chips, tarjetas pixel, etiquetas, agrandar sin cambiar el zoom, tocar y arrastrar para poner, buscar con HTML que sale como texto); los adornos nuevos en pixel y sin girar, los vasos más bajitos que una plantita; acomodar al frente del cuarto y en el porche; caminar y correr con rodilla y codo animados; el sol con rayos y la luna con su fase. Más la regresión de las fases 52 a 68 (se actualizaron las pruebas viejas que revisaban lo que cambió a propósito: la franja naranja, que ahora son 13 categorías, el nombre de la animación de correr y el aplastadito del cuerpo al pisar). La del florero de la Fase 55 sigue fallando a veces, igual que antes de esta fase (depende de dónde aparece el monito). |
| **No probado en teléfonos de verdad** | Cómo se ven los adornos, el organizador y el cajón nuevo en una pantalla real, si el buscador abre bien el teclado en iPhone y Android, y si el paso nuevo se siente natural en un teléfono lento. No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 70: girar sin deformar, el mismo pixel de frente y girado, la pared de enfrente y una bici de verdad

| | |
| --- | --- |
| **Por qué se deformaban** | Al girar, cada cosa se armaba con otra imagen (una muestra borrosa del dibujo, con otros colores), por eso girada «cambiaba» de estilo; cada cuadrito se salpicaba en dos puntos (quedaban rayas y agujeritos); y todo lo que no era caja se volvía un bloque macizo: la bici, la hamaca o las luces salían como manchas. |
| **El mismo pixel de frente y girado** | Ahora las dos vistas salen de la misma rejilla de cuadritos (`girar.js`, `rejilla`): misma paleta, mismo sombreado y el mismo contorno oscuro por fuera. Girada poquito (menos de unos 35°), la cara de enfrente conserva exactamente sus colores; sólo lo que de verdad se voltea baja un escalón de luz. |
| **Cada cosa con su forma** | Caja (roperos, refri, libreros, estufas…), redonda, asiento (respaldo atrás, asiento y patitas), plana (bici, hamaca, luces, cuadros, biombo, caballete: delgadita, como en la vida real) y sólida para lo demás: lo ancho es hondo, lo angosto (un poste, una manija) es delgado y las patas de abajo quedan en sus esquinas, adelante y atrás. Lo que tiene parte de enfrente aparte (la tina) se gira completo. |
| **Sin huecos ni rayas** | Se dibuja por rayos: cada pixel de la vista busca la primera cara que toca. Arriba lleva luz, los lados su escalón de sombra, entre caras una línea de pixel art; la espalda de los muebles es un tablero liso (antes salía a rayas) y los costados ya no toman la rayita oscura de la orilla. |
| **Lo vectorial ya no se ve embarrado** | Los colores casi iguales de los muebles dibujados con vectores (degradados, orillas suavizadas) se juntan en uno, como la paleta corta del pixel art. |
| **Pixel parejo** | El zoom de la casita se ajusta poquito para que cada cuadrito mida un número entero de pixeles de la pantalla (antes unos medían 2 y otros 3 y las cosas se veían chuecas). |
| **No girar lo que no tiene caso** | Botes, cubetas, la jaulita del pajarito, canastas y la lámpara de pie son redondos: se ven igual desde todos lados, así que no traen botón de girar. |
| **La bici, de verdad** | Redibujada cuadrito por cuadrito: dos rueditas redondas con sus rayos, el cuadro de bici, su asiento, el manubrio con puños, el pedal con su cadena y una canastita de mimbre con flores. De lado se ve delgadita, como una bici. |
| **La pared de enfrente** | Adentro, lo de enfrente donde ya no se puede acomodar se veía como piso. Ahora ahí está la pared de enfrente cortada bajito, como en una casita de muñecas: orilla, tapa clara, moldura y tableros, del color de la pared de cada cuarto, encima de las cosas. Se acomoda hasta justo antes de ella. |
| **Más muebles redibujados en pixel** | La mesa (mantel con olanes y bolitas, patas de madera y su florero), la silla (respaldo con corazón, cojín y patas), el telescopio (tubo del color elegido en su tripié, con destellitos), el micrófono de pie (rejilla y su cable enrollado en el pedestal) y el fuerte de cobijas (tienda acolchada con su entrada y foquitos que prenden y apagan en su propia capa, así no ensucian el techo). Siguen sirviendo igual: poner platos y adornos en la mesa, sentarse en la silla y meterse al fuerte. |
| **Costados y laderas parejos al girar** | Los costados ya no salen con rayitas de colores sueltos (se juntan en franjas parejas) y las laderas —el techo de la tienda, la orilla de lo redondo— se sombrean de un solo tono en vez de escalones claros y oscuros. |
| **Probado** | En Chromium a 390×844 (táctil), 412×915 a 2.625 (como el teléfono de la captura) y 1280×800: hojas con todo lo que se gira (de frente, 30°, 45°, 90°, 150°, 180°); que girada conserve el color principal de frente, sin huecos, con contorno opaco; la bici delgadita de lado y el sofá con hondo; la tina completa; botes y lámpara sin girar; la pared de enfrente en cada cuarto con su color; el pixel entero jugando y acomodando; la estufa de leña girada con su flama viva y sentarse en muebles girados. Más la regresión de las fases 52 a 69. |
| **No probado en teléfonos de verdad** | Cómo se ve todo en una pantalla real (sobre todo el pixel parejo en distintos teléfonos) y si a alguien le molesta que la casita se vea un poquito más chica o más grande por el ajuste del zoom. No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 71: cuatro vistas dibujadas, techo con focos de verdad, ventana nueva, puertas normales, subterráneo y física

| | |
| --- | --- |
| **Cuatro vistas, no 360** | Ya no se gira libre: cada mueble tiene **de frente, lado izquierdo, de espaldas y lado derecho** (el botón de girar va de 90 en 90 y dice qué vista es). Se acabaron las vistas chuecas de en medio que parecían un bloque grueso, y el teléfono trabaja mucho menos. Lo que estaba girado libre cae a la vista más cercana. En «Acomodar» la etiqueta dice «4 vistas». |
| **Costados y espaldas dibujados a mano** | Los muebles principales (sofá, sillón de lectura, silla, silla de escritorio, cama, tina, inodoro, lavabo, piano y escritorio) traen su costado y su espalda dibujados cuadrito por cuadrito, con la misma paleta de su frente. El sofá tiene su brazo enrollado, su respaldo atrás y sus patas; la silla, sus cuatro patas y su travesaño; la silla de escritorio, su pistón y sus ruedas; la cama, su cabecera acolchada con botoncitos de un lado y la cobija del otro; la tina, su panza redonda, la llave y sus patitas. La forma sale de cruzar su silueta de frente con su costado, así sentarse y acostarse siguen funcionando igual. Los demás usan su costado de siempre, ahora con menos rayas. De aquí en adelante, lo nuevo que se agregue trae sus cuatro vistas (catalogo/vistas.js). |
| **Techo** | Cada cuarto de adentro tiene techo: tablitas claras en perspectiva, su moldura donde se junta con las paredes y, arriba, la orilla de enfrente (el corte de la casita de muñecas, como el de los lados). Lo de la pared ya no se puede subir hasta el techo. |
| **Focos de verdad** | El foco pintado de antes (el de la foto) ya no está: ahora hay **focos que se cuelgan del techo** (nueva sección «Techo» en «Acomodar»): lámpara de campana (de colores), foco de filamento, candil con velitas y cristalitos, plafón, farol de papel (de colores), ventilador con luz (gira sus aspas prendido) y bola disco (destella). Son la luz del cuarto: de noche alumbran de verdad; cada uno se apaga o se prende al tocarlo (y se mece colgado de su cable) y el apagador del cuarto los apaga todos. Al acomodarlos sólo se recorren de lado: siguen colgados. Cada cuarto ya trae el suyo, y las casitas de antes lo estrenan donde estaba el de siempre (una sola vez, igual en los dos teléfonos). |
| **La ventana nueva** | Redibujada en pixel: marco blanco de madera con su cruceta, cenefa con olanes en su barra de latón, cortinas amarradas con moño y repisa con un cactus y una maceta con flores. Por el vidrio se ve el cielo de verdad (de día con sol y nubecita, de tarde, de noche con luna y estrellas, o lluvia) y al tocarla las cortinas se cierran de verdad (es otro dibujo, no se estiran). |
| **Puertas de tamaño normal** | Las puertas ya no son gigantes: las de atrás son más chicas (166 de alto en lugar de 196) y las de los lados ya no ocupan la mitad de lo hondo de la pared, con sus tableros y su manija acomodados. La «Puerta de la casa» del catálogo también es más chica. |
| **El subterráneo** | Lo de enfrente, donde ya no se acomoda, ahora es **tierra**, como si la casita estuviera sobre su terreno: la orilla del piso, capas de tierra, barro y roca, raíces, piedras, huesitos, gusanitos, cristales, **cráneos de dinosaurio** y un **gnomo enterrado**. Cada cuarto tiene el suyo (siempre igual). |
| **La barrita no tapa** | La barrita de girar, color, duplicar y quitar ya no se pone encima de lo que elegiste: va arriba si cabe; si no, abajo; si tampoco, a un lado. Cuenta su alto de verdad (con los colores son dos renglones), la barra de arriba y el cajón. Si algo es tan grande que no hay lugar, se pone donde menos lo tapa y transparentita. |
| **Física** | Jugando, lo que avientas **vuela en arco** según qué tan fuerte lo aventaste, cae, **rebota** (lo duro dos veces; lo blandito una y se aplasta) y **lo redondo rueda girando**; al caer, lo chiquito que estaba junto sale rodando. Los focos se mecen al tocarlos o si tu monito se da contra la pared (en vez de chuequearse). |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800, con dos cuentas: girar de 90 en 90 (y lo de antes cae a una vista), patas separadas de lado (sofá, silla, cama), techo pintado y su orilla en los 5 cuartos, sin el foco pintado, focos en cada cuarto colgados del techo, que alumbran, se apagan al tocarlos y con el apagador, 7 focos en «Techo», la mudanza de las casitas de antes, el foco que sigue colgado al acomodarlo, la ventana con sus cuatro cielos y las cortinas cerradas, el tamaño de las puertas, la tierra abajo del piso, la barrita sin tapar el sofá, el refri ni el ropero, el vuelo con rebote y rodada, y que tu amorcito ve lo mismo. Más la regresión de las fases 52 a 70 (a cuatro pruebas viejas se les cambió lo que esperaban: giros libres de 30°, lo vacío arriba de la pared, que ahora es techo, y 13 secciones en «Acomodar», que ahora son 14). |
| **No probado en teléfonos de verdad** | Cómo se ven el techo, los focos y la tierra en una pantalla real, y qué tan bien se siente aventar cosas con el dedo. No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 72: el foco que alumbra todo, un HUD que no tapa, salir con atrás, cámara suave, mapita de la casa y río en el jardín

| | |
| --- | --- |
| **El foco del techo alumbra el cuarto** | El foco de arriba es la luz de todo el cuarto: prendido, su luz cálida llena las paredes, los muebles y el piso (más fuerte debajo de él), con su brillito junto al foco. Apagado, de noche el cuarto queda oscurito y sólo alumbran sus lámparas. La luz sigue en escalones finitos de pixel, sin anillos marcados. |
| **Arriba, fuera del juego** | Ya no hay barra de «Volver atrás». Arriba quedan sólo el letrero del cuarto (con un mapita: tocarlo abre el mapa de la casa) y los botones Sonido, Mensajes, Vestir, Acomodar y **Más** (mapita, clima y hora, hablar en vivo, sonido y ajustes, pantalla completa y salir). Las necesidades son una tira de pastillitas de colores debajo, y **el cuarto empieza abajo de ellas**: el techo se ve completo y nada tapa el juego (lo que sobra abajo deja ver más tierra). «Todo guardado» sólo se asoma mientras guarda o si algo falló. |
| **Salir con atrás** | Para salir se usa el botón de atrás del celular: la primera vez sale una pestañita «¿Quieres salir del juego? Toca atrás otra vez»; si lo tocas de nuevo en ese ratito, sales. Si hay algo abierto (un menú, una hojita, los mensajes), atrás primero lo cierra. En la compu, Esc hace lo mismo. |
| **Lo plano ya no es un palito** | Lo que es plano (hamacas, bicis, cuadros, columpios…) ya no se gira de lado (se veía como un palo sin sentido): sólo de frente y de espaldas. Lo demás conserva sus cuatro vistas. |
| **Cámara suave** | La cámara sigue a tu monito con un acercamiento parejo según el tiempo de cada cuadro (sin tirones aunque el teléfono vaya lento) y se detiene sola al llegar. **Pellizca** con dos dedos (o ctrl + rueda en la compu) para acercar o alejar; al soltar, regresa solita a como estaba, con un rebotito. Al **mandar un mensaje**, la cámara se acerca suavecito a tu monito y vuelve, sin brincos. |
| **Puertas en pixel art** | Las puertas de atrás (84×168) son pixel art de verdad: marco con su sombra, hoja con tableros, ventanita de corazón y manija, del color de cada cuarto. La «Puerta de la casa» del catálogo también, con su arco. |
| **El mapita de la casa** | Se ve la casa entera en fila, como casita de muñecas: el jardín (por donde se entra) y cada cuarto con su color de pared y de piso, su nombre, y dónde están tú y tu amorcito. Entre cuarto y cuarto, su puertita. **Arrastra un cuarto** (con el dedo: déjalo presionado un ratito y muévelo) para acomodar la casa: las puertas se reacomodan solas y **cada puerta lleva al cuarto de junto**, también en el teléfono de tu amorcito. Toca un cuarto para **ir ahí** (tu monito camina por las puertas), sólo verlo, **ponerle nombre** o, si lo obtuviste, quitarlo. |
| **Cuartos nuevos** | Desde el mapita, «Cuarto nuevo»: obtienes otro cuarto (hasta cuatro), le pones nombre (o eliges una idea: cuarto de juegos, biblioteca, cuarto de música…) y nace con su ventana y su foco, conectado al final de la casa. Lo decoras en «Acomodar» como cualquier cuarto (ventanas, focos, muebles, pared y piso). Los nombres son sólo texto. |
| **Río y caminos en el jardín** | Nueva sección «Río y caminos» en «Acomodar»: tiras de río (a lo largo y hacia el fondo), dos vueltas, un laguito con nenúfares, puentecitos y cinco caminos (tierra, piedritas, ladrillo, madera y flores), cada uno a lo largo y hacia el fondo. El agua se mueve (olitas que corren) y se puede pintar de otro color; las piedritas, el ladrillo y las flores también. **Se pegan solas**: con una tira elegida, la siguiente sale pegadita a su punta (la vuelta se voltea sola para embonar), y al soltar una cerca de otra se juntan boca con boca. Se camina encima, y el puentecito va arriba del agua. |
| **Más cositas lindas** | En «Jardín»: cerquita (de colores), hongo casita, bebedero de pajaritos, letrerito de corazón, pajarera y macizo de flores. |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800: el foco que alumbra el piso y la pared de noche, el techo completo debajo del HUD y las necesidades, sin «Volver atrás», atrás una vez (pestañita) y otra (sale), el menú «Más», lo plano sólo de frente y de espaldas (el sofá con sus cuatro vistas), pellizcar (dos dedos y ctrl + rueda) que regresa solo, el zoom al mandar mensaje, las puertas pixel de 84×168, el mapita (abrir, arrastrar con el dedo y con mouse, puertas que coinciden, cuarto nuevo con nombre, nombre sólo texto, «Ir aquí» caminando, quitar el cuarto) y el río que crece pegadito (con la vuelta volteada sola) y los caminos que se pegan al soltarlos. La regresión de las fases 52 a 71 se corrió en la Fase 73 (ver ahí). |
| **No probado en teléfonos de verdad** | El atrás del celular (en Android con la app y en el navegador; en iPhone no hay botón de atrás: se sale con el gesto de regresar o desde «Más»), cómo se siente pellizcar y arrastrar cuartos en el mapita con el dedo, y cómo se ve la luz del foco en una pantalla real. No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 73: el cuarto sin tierra al jugar, un cajón que se desliza de verdad, cocinar y comer como actividades vivas, y la comida en pixel art

| | |
| --- | --- |
| **La pared de enfrente al jugar** | Jugando ya no se ve la franja de tierra ni el piso de afuera debajo del cuarto: se ve la pared de enfrente cortada (su remate, su moldura y el tapiz del cuarto, con su sombrita), respetando la perspectiva de la cajita. Al entrar a «Acomodar» vuelve la tierra (ahí se ponen cosas y se ve dónde cabe todo) y la cámara se aleja un poquito para tener más lugar. |
| **El cajón de «Acomodar»** | Deslizar el cajón (chico, de lado; grande, hacia arriba) lo mueve con el dedo, parejito, sin sacar cosas sin querer. Para poner algo: **tócalo** (va al cuarto) o **déjalo presionado** un ratito (la tarjetita se hunde y se levanta) y llévalo a donde quieras; con el mouse, clic o arrastrar. En el cuarto, deslizar sobre un mueble sin elegir mueve la vista, y dejarlo presionado lo levanta. Las miniaturas se preparan antes de verse y las cosas nuevas se pintan ya listas: sin parpadeos al cambiar de sección, al levantar ni al soltar. |
| **Cocinar de verdad** | Cada platillo tarda lo suyo (de 12 segundos a un minuto, nunca más; cada vez varía un poquito). Lo que se cocina vive en la estufa: **sigue cocinándose solo** aunque tu monito se vaya (o cierres el juego) y tu amorcito ve lo mismo. Si tu monito (o el de tu amorcito) se queda junto a la estufa, va **al doble**: la pastillita dice «x2», se pone rosita con rayitas que corren, el fuego crece y sale más vapor. Al terminar queda listo («¡Listo!»): si estás junto lo tomas solito; si no, tocas la estufa y tu monito va por él. Tu monito cocina **de perfil**, a un lado de la estufa, revolviendo con la cuchara. |
| **Fuego, humo y calor en pixel** | En un lienzo chiquito de cuadritos que sólo se anima mientras se ve: llama de gas con su base azul y lenguas que lamen los lados del sartén (brasas en el asador), humo y vapor que suben con tamaños, velocidades y direcciones distintas y se deshacen en tramado, chispitas, burbujas en la olla, chisporroteo en el sartén, ondas de calor y, ya listo, su vaporcito y brillitos. La estufa también alumbra el cuarto de noche mientras cocina. |
| **Comer como se come** | Cada bocado es una secuencia: mira la comida, recoge (la cuchara hace su giro), lo lleva a la boca mientras la cabeza se acerca, muerde (boquita abierta y migajitas del color de la comida), mastica de 3 a 5 veces moviendo la cabeza mientras la mano baja, y hace una pausa que varía (a veces cierra los ojitos de gusto). Sentado a la mesa se mueven aparte el brazo, el tronco y la cabeza del monito de bulto; de pie, el brazo con su codo. **La comida se acaba**: a lo que traes en la mano le faltan mordidas en escalones de pixel y en la mesa el plato se va vaciando bocado a bocado. Tu amorcito ve la misma secuencia en su teléfono. |
| **La comida en pixel art** | Todo lo que se come o se trae en la mano está dibujado cuadrito por cuadrito, como las referencias: contornos del color de lo que encierran (no negros), dos o tres tonos de sombra y su brillito. Platillos de 22 × 15 cuadritos (el plato o el tazón y la comida encima) y cositas de 16 × 16: hotcakes con mantequilla y miel, huevitos con tocino, pizza, hamburguesa con ajonjolí, pastelito, ramen con huevo y naruto, pozole, sushi, pollito rostizado, cuernitos, donitas, papitas, hot dog, taquitos y más; manzana, plátano, uvitas, sandía, galleta, helado, paleta, cafecito con corazón, limonada, malvavisco tostado, naranja, y las **cajitas de leche** de fresa, plátano, chocolate y natural. También el libro, el ramito, la cartita, la estrellita (con carita), la pelotita y el osito. |
| **Cositas de cocina** | Como la cocinita de la referencia, en el mismo pixel que los muebles: platos de adorno para la pared (rosa, lila y azul, el de en medio más arribita), repisa con su frasco de manzanas y su bolsita de pan, botecito de cucharas (con su batidor), pay de cereza con su enrejado, panquecito con su cereza y el platito del gatito (en «Mascotitas»). |
| **Recetas nuevas** | Taquitos, papitas fritas y donitas (sartén), sushi (olla), pollito rostizado y cuernitos (horno) y hot dog (asador): 23 en total. «¿Qué cocinamos?» dice cuánto tarda cada una y la lista se desliza hasta abajo. Del refri salen también las cajitas de leche, donitas y cuernitos; de la hielera, refresco y leche de fresa (quitan la sed). |
| **Probado** | En Chromium a 390×844 (táctil) y 1280×800: la pared de enfrente al jugar y la tierra al acomodar; deslizar el cajón sin sacar nada (de lado y hacia arriba); mantener presionado una tarjetita, llevarla y soltarla en el cuarto; clic y arrastrar con mouse; tiempos de 12 a 58 segundos; al doble junto a la estufa (el doble de avance que lejos), que sigue sola al alejarse, que queda lista y que tocando la estufa tu monito va por ella; comer de pie (tres mordidas en cuadritos y se acaba) y en la mesa (seis mordidas y el plato se vacía); todos los dibujos de comida con sus medidas exactas; las 23 recetas y su lista que se desliza. Regresión de las fases 52 a 72 (móvil y compu): todo en verde; cuatro pruebas viejas se actualizaron porque probaban cosas que cambiaron a propósito (comer ahora tarda unos segundos, en el cel un mueble se levanta manteniéndolo presionado, el refri da cosas nuevas y el botón de pantalla completa vive en «Más» desde la Fase 72). La prueba vieja casita56 todavía busca botones del HUD de antes de la Fase 72 (el del clima): falta actualizar esa prueba, no es una falla del juego. |
| **No probado en teléfonos de verdad** | Cómo se siente el «mantener presionado» y deslizar el cajón con el dedo en Android y iPhone, el ritmo de las animaciones de comer en un teléfono lento, y cómo se ven el fuego y la comida en pixel en una pantalla real. No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 74 (primera parte): volumen 2.5D en los muebles y cuartos con relieve

| | |
| --- | --- |
| **Muebles con volumen** | Todo lo que va en el piso y se puede girar ahora se ve de frente con su grosor: el mismo frente de siempre (mismos cuadritos, mismo lugar, lo vivo encima sigue moviéndose) y, arriba, su tapa en perspectiva (la cubierta del mueble, el asiento y el respaldo del sillón, la tapa del refri o del librero) del color de su material. La tapa tiene su filo de luz adelante, se apaga un poquito hacia atrás, queda en sombrita junto a lo más alto (el asiento junto al respaldo), y el mueble se oscurece donde toca el piso; trae su sombra pixel con la forma de su base. Es la misma vista que al girarlo, así de frente y girado se ve igual de hondo. Las miniaturas de «Acomodar» y del organizador también. Lo que ya venía dibujado con su tapa, lo plano (bici, hamaca, cuadros) y los adornitos chicos se quedan como estaban. |
| **Sombreado nuevo** | Lo que venía de dibujo liso se sombrea por partes, como pixel art a mano: filo de luz arriba, orilla en sombra abajo y a la derecha, y lo de abajo de las partes grandes se apaga en escalones tramados. |
| **Cuartos con relieve** | Pared, piso y cajita en cuadritos de 4 (los mismos que los muebles). Tapices rehechos con su relieve (rayas con puntitos bordados, lunares con brillito, corazones y estrellas sombreados, ladrillos de tonos distintos, azulejos con bisel y florecita, cuadritos de mantel). Pisos de tablas escalonadas de tonos distintos con vetas, rendijas y nuditos; mosaico con florecitas; barro con bisel. Lambrín con pasamanos y tableros hundidos, y zoclo con su remate y ranura, en la pared de atrás y en las de los lados (en perspectiva). Moldura del techo con su perfil y su sombrita en la pared, y sombras tramadas en los rincones. |
| **Pendiente** | Los redibujos a mano de los muebles principales (refri, estufa, barras, cama, ropero, sofá…) con tapas diseñadas no se alcanzaron a hacer: el motor ya acepta una tapa dibujada a mano por mueble (`tapa`), pero ningún mueble la usa todavía. (Fase 75: la cocina ya la usa; los demás siguen pendientes.) |
| **Probado** | En Chromium a 390×844: sala y cocina con 30+ muebles en volumen, lambrín y texturas nuevas; casita73 y casita61 en verde con el dibujo nuevo. No se corrió la regresión completa con la Fase 74. |
| **No probado en teléfonos de verdad** | Cuánto tarda en un teléfono lento preparar la vista con volumen de cada mueble la primera vez (después se guarda), y cómo se ven las texturas nuevas en una pantalla real. No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 75: sin parpadeos, arrastrar donde va el dedo, cositas encima con hondura y la cocina en pixel con volumen

| | |
| --- | --- |
| **Parpadeos** | La causa era que cada mueble salía primero dibujado liso y, un momento después, cambiaba a su vista con volumen (en un teléfono lento, casi un segundo); y las miniaturas del cajón llegaban tarde y con un desvanecido. Ahora: las vistas con volumen se guardan en el teléfono (IndexedDB, `casita-vistas`) y la siguiente vez salen al instante; al entrar a la casita se preparan antes de mostrarla (paso «Dando volumen a los muebles»); un mueble no se enseña hasta que su vista está lista (nunca el cambio de liso a pixel); el resto del catálogo se prepara solito cuando el teléfono no está ocupado, y las miniaturas del cajón salen ya dibujadas, sin desvanecido. Las vistas se hacen de una en una y dejan respirar al teléfono entre cada una. |
| **Arrastrar al acomodar** | Lo que ves es donde queda. Un mueble del piso ya no se puede subir a la pared (al soltarlo caía hasta atrás); si encima de otro no cabe, se recorre poquito (hasta 60) mientras lo arrastras, y si cerca no hay lugar se pinta en rojo y al soltarlo regresa a su lugar con el aviso «Ahí no cabe». El agarre es desde el pie que se ve (antes, lo que estaba encima de un mueble brincaba al agarrarlo). |
| **Cositas encima, con hondura** | Lo de atrás se dibuja más chico (la perspectiva del cuarto), pero la tapa donde se apoyan las cositas se calculaba sin esa escala: una taza que se veía arriba del refri caía enfrente de la puerta. Ahora, al arrastrar una cosita, se busca la tapa que está debajo de lo que ves (con la escala de cada mueble) y se posa ahí mientras la arrastras, casi sin levantarla, para ver dónde queda; al soltarla se queda justo ahí, a la hondura donde la pusiste (adelante, en medio o atrás de la tapa que se ve). Si dos muebles se enciman (una barra delante del fregadero), gana el de adelante. La tapa de arriba de los muebles con volumen también se puede tocar para seleccionarlos. |
| **La cocina en pixel con volumen** | Refri, estufa, fregadero, las cinco barras (cafetera, tostador, microondas, licuadora y frutero) y la alacena dibujados a mano, cuadrito por cuadrito, al estilo de una cocinita pixel art acogedora (piezas originales, no copiadas de la imagen): refri crema de dos puertas con imanes, fotito y notita (por dentro, su leche, mermelada, pastelito y huevitos); gabinetes turquesa con tableros con bisel y perillas de latón; cubierta crema con vetitas; estufa con tablero de perillas, relojito y horno de vidrio que se prende naranja; hornillas de verdad en la tapa (con su parrilla y su hondura), la tarja metida en la cubierta del fregadero con su coladera, llave de latón, jabón y matita; alacena con repisas de madera, frascos, bolsita de papel, platos, tazas colgadas y botes. Todo lo que se movía sigue igual (la puerta del refri se abre, el horno, el chorro, el vapor, el pan, el platito del micro, el vaso de la licuadora, el sartén y la olla) y hacen lo mismo de siempre. Los colores de antes se pueden seguir eligiendo; el crema (refri) y el turquesa (barras y fregadero) son los nuevos de primero. Archivo: `catalogo/cocina75.js` (la tapa de arriba se dibuja con `tapa`, y lo de encima de la cubierta lleva su `perfil` de hondura). |
| **Costados más limpios** | Una franjita de hasta tres renglones en el costado de un mueble se une a la de junto que sea del mismo mueble y se le parezca (antes agarraba el color de lo que estaba encima: la orilla de la cubierta salía del color de la cafetera). Las vistas guardadas se rehacen solas una vez (versión `75b`). |
| **Probado** | En Chromium a 390×844 (toques) y 1280×800 (mouse). Parpadeos con el procesador 6 veces más lento: 0 cuadros con muebles escondidos o imágenes sin decodificar al cambiar de cuarto, entrar a «Acomodar», cambiar de categoría y arrastrar (al cambiar a una categoría que aún no se preparaba, sus miniaturas salen vacías unos cuadros antes de aparecer, sin cambiar de dibujo). Arrastrar muebles: quedan donde va el dedo (0 a 20 de diferencia, por el recorrido para no encimarse) o regresan si no caben. Subir una taza: encima del refri (atrás, en medio y adelante de la tapa), de la estufa y de una barra delante del fregadero, siempre donde se veía. Las partes vivas de la cocina nueva (puerta, horno, micro, chorro) revisadas en imagen. Regresión: casita73 (celular y compu), casita61 (celular y compu), casita72, casita71 y casita70 en verde. casita71 y casita70 fallaban por la Fase 74 (el lienzo del cuarto pasó a cuadritos de 4, y el contorno oscuro de la mesita se volvió su color más común), no por esta fase: se ajustaron esas pruebas. |
| **No probado en teléfonos de verdad** | Cuánto se tarda el primer «Dando volumen a los muebles» en un teléfono lento de verdad, y arrastrar con el dedo real (se probó con toques simulados). No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 76: cámara y zoom sin parpadeos, olla en pixel con lo que se cocina, gabinetes y refri que guardan, y tus propios objetos

| | |
| --- | --- |
| **Cámara y zoom** | Lo que daba tirones y parpadeos al deslizar o pellizcar: (1) las vistas con volumen del catálogo se preparaban en ratos «libres» aunque estuvieras moviendo la cámara (cada una ocupa al teléfono un ratito): ahora se pausan mientras tocas, deslizas, pellizcas, arrastras o la cámara sigue a tu monito (`pausarVistas` en girar.js); (2) la capa de luces preguntaba en cada cuadro su tamaño y dónde estaba la casita, y eso obligaba a recalcular toda la página: ahora lo sabe por un `ResizeObserver` y por una cuenta con lo que ya se conoce (probada igual a lo medido en todos los cuartos), y al pellizcar (y en el zoom del mensaje) se escala junto con la casita en lugar de redibujarse; además se acomoda en el mismo cuadro al deslizar, ya no un cuadro después; (3) el lienzo tiene su propia capa (`will-change`), así el pellizco escala lo ya pintado sin volver a dibujar todo; (4) si la pantalla cambia poquito de alto (la barra del navegador), la casita ya no cambia de tamaño de golpe. Lo nuevo que tarda en prepararse ya no se queda escondido más de 2.5 s. |
| **La olla y el sartén** | En pixel, en cuadritos como la estufa: el sartén de hierro con su mango de madera y la olla rosita con su corazón y su boca con el caldo del color de la comida. Adentro se ve lo que se está cocinando: el platillo de la receta (hotcakes, huevitos, pozole, ramen…); lo que no tiene platillo que mostrar (chocolate, papitas) se ve como su relleno. Las llamitas y el vapor también en cuadritos. |
| **Gabinetes que guardan** | Las cinco barras y el fregadero: tocar sus **puertas** (la parte de abajo) las abre, se ve su hueco con su repisa y lo guardado, y sale su hojita para sacar, ordenar y **«Guardar una cosita»** (una lista de las cosas chiquitas, sin ir a «Acomodar»). Tocar lo de arriba hace lo de siempre (café, agüita…); abiertos, cualquier toque los cierra, y al cerrar la hojita se cierran. En «Acomodar», con las puertas abiertas, una cosita soltada en las puertas se guarda; soltada en la cubierta se queda encima. |
| **El refri con su comida** | Ya no da comida infinita al azar: tiene **su propia comida** en tres repisas (doce lugares) que se ve al abrirlo. La primera vez trae algo de súper (manzana, leche, helado, uvas, sandía, leche de fresa, galleta, plátano). Tocar algo: tu monito va, lo saca y se lo lleva en la mano (sale del refri); al comérselo se acaba. Se rellena con **«Agregar comida»** (fruta, lácteos, panecitos, bebidas) o con **«Guardar …»** lo que llevas en la mano (un platillo que cocinaste, fruta del frutero). Se guarda en la casa y lo ve tu amorcito. Por dentro ya no tiene comida dibujada: lo que ves es lo que hay. |
| **Tus objetos** | Carpeta `assets/objetos-casita/` con una carpeta por categoría (sala, cocina, recamara, bano, estudio, terraza, jardin, cositas, adornos, plantas, pared, limpieza). Deja ahí tus `.png` (mejor con fondo transparente), `.jpg` (se le quita solo el fondo liso de las orillas) o `.webp`, cada objeto en su carpetita (`frente.png`, `derecha.png`, `izquierda.png`, `atras.png`, `abierto.png`, `funcionando1.png`, `funcionando2.png`…) o sueltos (`sillon.png`, `sillon-derecha.png`, `sillon-abierto.png`…); también `abierto-derecha.png` y `funcionando2-izquierda.png`. Salen en «Acomodar» en su categoría, como objetos de verdad: **de tamaño de mueble** (el pixel art chiquito, hasta 96 pixeles, se agranda ×4 como todo el juego; lo grande se ajusta al alto de su categoría; para escoger: `@150` en el nombre o `info.txt` con `alto: 150`, `nombre: …`, `velocidad: …`), con su sombra, se mueven, se ponen encima de muebles (lo chiquito) y se cuelgan (lo de `pared/`). **Girar** muestra la imagen de ese lado (sin izquierda, la derecha al revés; sin lados, no se gira; sólo con espaldas, frente y espaldas). **Abierto**: tocarlo lo abre y lo cierra. **Funcionando**: tocarlo pone sus cuadros en bucle hasta que lo vuelvas a tocar. Con los dos: cerrado → abierto → funcionando → cerrado. La lista (`indice.json`) la arma `node herramientas/objetos-casita.mjs` (lee el tamaño de cada imagen) y la acción de GitHub «Objetos de la casita» la rehace sola al subir imágenes; con el servidor de casa, lo recién dejado aparece sin esperar. Cómo se leen los nombres: `catalogo/propios-nombres.js` (lo usan la herramienta y el juego); en el juego: `catalogo/propios.js`. La carpeta va vacía (con su LÉEME). |
| **Probado** | En Chromium a 390×844 (toques) y 1280×800. Cámara: grabación cuadro por cuadro deslizando y pellizcando (acercar y alejar): 0 cuadros con objetos escondidos o imágenes sin decodificar; perfil del procesador durante los gestos: lo que costaba medir la página bajó de 1.3 s a 0.4 s (procesador 4 veces más lento); la luz calculada sin medir da exactamente lo mismo que midiendo, en sala, cocina, recámara y jardín. Olla y sartén con hotcakes, huevitos, pozole, ramen y chocolate (en imagen). Refri: abrir (8 cosas de inicio, se ven en sus repisas y la puerta abierta), sacar (se va a la mano, quedan 7), agregar comida, cerrar al cerrar la hojita. Gabinete del fregadero: tocar sus puertas lo abre, «Guardar una cosita» la guarda y se ve adentro; cerrado no se ve; tocar arriba da agüita. Tus objetos con imágenes de prueba: salen en su categoría con miniatura, de 96 × 80 (pixel art ×4) y 109 × 80 (`@80`), la .jpg sin su fondo blanco, girar a 90°, 180° y 270° muestra derecha, atrás y la derecha al revés, y tocar va cerrado → abierto → funcionando (un cuadro a la vez, en bucle) → cerrado. Regresión: casita73 (celular y compu), casita61 (celular y compu), casita72, casita71 y casita70 en verde. |
| **No probado en teléfonos de verdad** | Los tirones y parpadeos de la cámara y el zoom se midieron en Chromium sin tarjeta de video (ahí pintar cuesta mucho más que en un teléfono): el código de la página dejó de recalcular en cada cuadro, pero cuánto se nota en un teléfono de verdad está por verse. Los objetos tuyos se probaron con imágenes de prueba (ya borradas); la acción de GitHub no se ha corrido todavía en GitHub. No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 77: revisión completa — gestos que no se confunden, sin zoom que no pediste, menos gasto en reposo y el teléfono acostado

Se revisó todo el juego por partes (errores, gestos, cámara y zoom, animaciones, rendimiento y memoria, cómo se ve en
cada pantalla) midiendo antes de cambiar. Sólo se tocó lo que tenía una falla medida; nada de lo que ya funcionaba se quitó.

| | |
| --- | --- |
| **Diagnóstico** | Todos los cuartos en tres pantallas (celular parado 390×844, celular acostado 844×390 y compu 1280×800): 0 errores, 0 objetos escondidos en el cuarto que se ve, 0 imágenes sin decodificar. Entrar y salir de la casita cinco veces: al salir quedan 0 intervalos y 0 bucles de dibujo; la memoria se queda entre 13 y 14 MB (no crece); los nodos que quedan se liberan solos en la siguiente recolección. Los tres temporizadores largos que quedan al salir son del programador de tareas de la app (`rendimiento.js`), no de la casita, y no se acumulan. |
| **Dos dedos que se confundían** | (1) Si ibas arrastrando algo (o cargando a tu monito) y tocabas con un segundo dedo, ese segundo dedo **reemplazaba** el gesto: lo que llevabas se quedaba «levantado» para siempre. Ahora, si ya llevas algo, el segundo dedo se ignora (no hay zoom a medias); si no llevabas nada, es un pellizco y el primer dedo ya no cuenta como toque. (2) Si empieza un pellizco mientras eliges algo con el dedo presionado, se cancela sin elegirlo. (3) Soltar el dedo o el mouse encima de un botón ya termina el gesto (antes se quedaba a medias). (4) El mouse soltado fuera de la ventana ya no deja un arrastre colgado. |
| **Zoom que no pediste** | Se anotó el zoom cuadro por cuadro abriendo «Más», ajustes, mensajes con teclado, la barra del navegador, Acomodar, el cajón grande y chico, los cuartos, girar el teléfono y el zoom del mensaje. Sólo uno cambiaba solo: **buscar una cosita en Acomodar** (al salir el teclado la casita se encogía y al cerrarlo quedaba más grande que antes, 0.625 → 0.42 → 0.75). Ahora, mientras escribes en cualquier campo de la casita, el tamaño no cambia, y al terminar se mide una sola vez cuando el teclado ya se fue (queda en 0.625). Lo demás ya era estable o es a propósito (Acomodar se aleja suave; el mensaje acerca y regresa). |
| **El menú «Más»** | Se quedaba abierto detrás de otras hojitas si tocabas otro botón de arriba (Vestir, Mensajes…). Ahora cualquier toque fuera del menú lo cierra, abrir una hojita lo cierra, y el botón «Más» lo abre y lo cierra. |
| **Caminar** | Si le dabas otra orden a tu monito a medio paso, la ruta y la velocidad se calculaban desde la meta vieja (no desde donde se veía) y daba un jalón. Ahora parte de donde de verdad está: el salto más grande medido entre cuadros, cambiando de destino tres veces, fue de unos 10 px (lo normal de su paso con la cámara siguiéndolo). |
| **Sentarse** | Al pararse de un asiento y volverse a sentar en menos de 0.14 s (pasa con lo que llega de tu amorcito), la imagen del monito sentado se borraba y no se veía hasta su siguiente parpadeo (hasta 5 s). Ya no. |
| **Gasto en reposo** | Dentro de la casita, sin hacer nada, había **dos bucles a 60 cuadros por segundo** todo el tiempo: el viento (aunque estuvieras adentro, donde no hay viento) y la capa de luces (aunque nada cambiara). Ahora el viento se apaga solo adentro y se prende al salir al patio (o al cambiar los gráficos), y la capa de luces se «duerme» cuando sus luces no cambian y se asoma cada 0.18 s; en cuanto algo se mueve (deslizar, zoom, lluvia, luciérnagas, prender una lámpara) vuelve cuadro por cuadro en el mismo cuadro. Medido: de 120 a unos 5 cuadros por segundo en reposo (menos batería y menos calor). |
| **Teléfono acostado** | Con poca altura, las necesidades ocupaban un renglón entero y el cuarto quedaba chiquito (0.42) y cortado abajo. Ahora van en la misma fila que la barra (entre el cuarto y los botones; si no caben, se quedan en su renglón), el cuarto se ve 9 % más grande y completo (0.458, sin cortarse). Además, al ajustar el tamaño a pixeles parejos ya no se permite cortar más de un poquito del frente del piso jugando. En celular parado y en la compu no cambia nada (mismos tamaños). |
| **Etiquetas de arriba** | «Mensajes» y «Acomodar» tocaban la orilla oscura de su botón: letra un pelito más chica y apretadita. |
| **Probado** | En Chromium a 390×844 (toques con varios dedos simulados), 844×390 (acostado) y 1280×800. Gestos: arrastrar un sofá en Acomodar y poner un segundo dedo → sigue arrastrando y al soltar queda donde iba, sin nada «levantado»; cargar al monito y poner un segundo dedo → al soltar queda en el piso; pellizcar en el piso → el monito no camina y la casita regresa a su tamaño; cambiar de destino tres veces a media caminata → salto máximo de 10.5 px por cuadro. Menú «Más» (celular y compu): se cierra al tocar Vestir, al tocar el piso, al escoger una opción, y al tocar «Más» otra vez; las etiquetas de arriba ya no se cortan (la más justa, «Acomodar», con 2.9 px de aire). Zoom anotado cuadro por cuadro: sólo cambia al entrar y salir de Acomodar y al girar el teléfono. Acostado: 0.42 → 0.458 y el cuarto completo (sobra 0 px); parado y compu siguen en 1. Reposo: de 120 a 5 cuadros por segundo; al salir, 0 intervalos y 0 bucles; memoria entre 11.5 y 13.8 MB en cinco entradas y salidas. Recorrido por los siete cuartos en las tres pantallas: 0 errores, 0 imágenes sin decodificar, 0 objetos escondidos del cuarto que se ve (los escondidos que se cuentan en pantallas anchas son de los otros cuartos, que no se muestran a propósito), y Mensajes, Vestir, Acomodar, Más, el mapita y las recetas abren bien. Regresión: casita73 (celular y compu), casita61 (celular y compu), casita72, casita71 y casita70 en verde. |
| **No probado en teléfonos de verdad** | Todo se midió en Chromium sin tarjeta de video; los dedos fueron simulados (CDP), no un teléfono de verdad. El ahorro en reposo debería notarse en batería y calor, pero no se midió en un teléfono. El teclado se simuló achicando la pantalla. No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 78: los muebles con volumen de verdad — cama, ropero, tina, piano, tele y libreros vistos desde arriba

Se revisó cuarto por cuarto cómo está construido cada mueble (hoja de contactos de frente y girado) y se corrigió lo que
se veía plano o pegado como calcomanía: no sólo con sombras, sino redibujando la construcción de cada objeto. El pixel
art, la paleta pastel y la rejilla de 4 se quedan; nada se difumina ni se filtra. Lo que hace cada mueble (dónde se
acuestan o sientan los monitos, sus acciones, sus colores, sus puertas y pantallas vivas) no cambió.

| | |
| --- | --- |
| **Lo que estaba mal** | La tapa (la cara de arriba) de casi todo salía del mismo color del frente estirado hacia atrás: el ropero, la cama, la tina y el piano se leían como cajas lisas. La cama girada no era un volumen: su cobija es toda viva y, al meterla en el dibujo quieto, quedaba un SVG roto que el navegador no podía decodificar; el juego caía sin avisar al dibujo plano (sin tapa, sin colchón). Los muebles «flotaban» un pelito sobre su sombra. Los monitos acostados quedaban flotando sobre el colchón nuevo. |
| **Motor (girar.js)** | La tapa automática es un escalón más clara que el frente (y se oscurece hacia atrás), el filo entre tapa y frente se marca más, y debajo de donde cada mueble toca el piso hay una **sombra de contacto** de dos renglones (la de arriba más oscura) horneada en la misma imagen: se ve apoyado, no flotando. La paleta de la tapa puede depender del color elegido. El «frente» vacío ya no rompe el dibujo (`conFrente`). Las vistas guardadas se rehacen solas (`VER_VISTAS = "78"`). |
| **Muebles redibujados (`catalogo/muebles78.js` + `lienzo.js`)** | Cuadrito por cuadrito, con su **tapa dibujada** (`tapa(u, z, W, D, v)`) y su `perfil` de hondura por franjas. **Cama**: cabecera acolchada al fondo en el color elegido, colchón blanco visto desde arriba con dos almohadas con contorno, cobija del color elegido con corazoncitos (la del frente sigue viva y tapa al monito), marco de madera y patitas. **Ropero**: cornisa, marco de dos cuadritos (para que los costados sean madera y no el interior), barra con ropa, repisas y zapatos adentro; las puertas siguen abriendo (`puerta-i`/`puerta-d`). **Buró** con su libro encima y su lámpara viva. **Escritorio** con cubierta, cajonera y la laptop viva al fondo. **Tocador** con espejo y cubierta. **Baúl** con tapa y juguetes vivos e interior dibujado. **Librero** y **librero alto** con libros distintos por repisa. **Tele** con mueble bajo y pantalla/canales vivos. **Piano** con el teclado visto desde arriba, la caja atrás y las notas vivas. **Tina** con borde grueso, agua adentro (tres tonos) y la espuma viva. Las vistas de lado dibujadas a mano de la cama, la tina, el piano y el escritorio (`vistas.js`) se quitaron: ahora salen del volumen. |
| **Monitos acostados** | La imagen del monito se sube media hondura del mueble al colocarla (como para lo sentado); acostado eso lo dejaba en el aire. Ahora se compensa y se calibró con el colchón nuevo: la cabeza en la almohada y la cobija los tapa del pecho para abajo (medido: el cuerpo se hunde en el colchón y lo que asoma queda bajo la cobija). En la tina y el camastro se ven bien. |
| **Probado** | Hoja de contactos de todos los muebles redibujados de frente y a 0°, 90°, 180° y 270°: tapas visibles con su color, sin huecos, puertas y pantallas vivas en su lugar. En el juego (compu): recámara, sala, estudio, baño, terraza y jardín con capturas de cada uno; la cama con los dos monitos acostados, la tina con los dos bañándose y el camastro con uno dormido. Recorrido por los siete cuartos en celular (390×844) y compu (1280×800): 0 errores y 0 imágenes sin decodificar (antes la cama fallaba en todos los ángulos). Sintaxis de los ocho módulos tocados revisada. Regresión: casita73 (celular y compu), casita61 (celular y compu), casita72, casita71 y casita70 en verde; en casita70 se ajustó una comprobación que suponía la tina de antes (su dibujo base era sólo la mitad de atrás, así que girada medía más del doble): ahora el dibujo base ya trae el frente y se comprueba que girada salga por lo menos tan llena como plana. |
| **No probado en teléfonos de verdad** | Todo se vio en Chromium sin tarjeta de video; no se midió en un Android ni en un iPhone de verdad. El costo de dibujar las vistas es el mismo de antes (mismo motor, se hornean una vez y se guardan). No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 79: estable en el teléfono — sin parpadeos, sin cosas ni monitos que desaparecen, arrastrar con el dedo y la noche completa

Con capturas de un teléfono de verdad se vio: al entrar a Acomodar parpadeaba todo, el monito salía a pedazos (la cabeza
sola, sin piernas), los muebles, la fuente y partes del cajón desaparecían y volvían, al arrastrar un mueble del cajón se
quedaba «puesto donde sea», y al alejar con dos dedos de noche sólo un rectángulo en medio quedaba de noche. Se midió
antes de cambiar (capas del compositor, repintados y animaciones, con un teléfono simulado de densidad 2.75) y se
corrigió la causa de cada cosa, sin quitar funciones.

| | |
| --- | --- |
| **La causa de los parpadeos** | En el teléfono, cada capa que el navegador pinta aparte ocupa memoria de video. La casita tenía **entre 170 y 290 capas**: detrás seguía vivo y pintándose todo lo demás (los 36 cuadros del mapa de «Nuestros días», el menú principal y sus animaciones, el editor), los cuartos que no se ven, un velo de color con mezcla «soft-light» del tamaño del cuarto (en el jardín 2400 × 2700, que obliga a volver a dibujar todo lo de abajo), las 28 tarjetas del cajón (su animación de entrada se quedaba puesta para siempre), las copas de los árboles y las animaciones del monito. Además el lienzo tenía su capa fija (Fase 76): al acercar con dos dedos el teléfono guardaba todo al tamaño más grande, y al alejar o al entrar a Acomodar se le acababa la memoria. Cuando se acaba, el navegador deja de pintar pedazos: justo lo que se veía. |
| **Lo que se cambió** | Mientras juegas, lo de atrás de la casita no se pinta (`html.ca-abierta`; al salir vuelve todo). Los cuartos que no se ven tampoco, ni su velo de luz, ni las animaciones de sus `::before`/`::after` (la lluvia, los rayos del sol y las mariposas seguían corriendo). El velo de color es normal (sin mezcla). La viñeta vacía y su capa del tamaño de la pantalla se quitaron. El lienzo tiene capa propia sólo mientras pellizcas. Al entrar a Acomodar la casita se aleja de golpe (la animación obligaba a dibujar todo dos veces). Acomodando: el viento se apaga (los árboles quietos y sin capa propia), el monito y los adornos se quedan quietos. Las motitas de polvo flotando sólo en Calidad y Ultra. La lluvia con física ya no borra su lienzo 30 veces por segundo adentro de la casa, donde no llueve. |
| **Capas, antes → ahora** | Recámara jugando: 173 → 48. Acomodar en la cocina: 192 → 36. Jardín jugando: 260 → unas 140. Acomodar en el jardín: 292 → 95. Área pintada de la recámara: de 12.7 a 6.6 millones de pixeles (de la pantalla, sin contar la densidad). |
| **Arrastrar con el dedo** | En el teléfono, si el dedo se movía tantito de lado mientras arrastrabas, el navegador creía que querías deslizar (la vista o la tira de tarjetas), cancelaba el arrastre y la cosa se soltaba donde iba. Ahora la casita tiene desde que se abre un escucha que frena el deslizar sólo cuando de verdad llevas algo (del cajón, lo elegido al acomodar, tu monito cargado), y si aun así el navegador cancela, se sigue con el toque hasta que levantes el dedo. Además, un mueble nuevo del cajón que no cabe donde lo sueltas ya no regresa a donde «nació» (junto al cajón): queda en el lugar libre más cercano, y si no hay ninguno no se pone y te avisa. |
| **La noche al alejar** | La capa de la luz (WebGL) se achicaba junto con la casita al pellizcar y dejaba un rectángulo de noche en medio. Ahora es más grande que la pantalla (164 %), así que alejando al máximo (0.62) sigue cubriendo todo; las luces quedan en su lugar porque se calculan con su tamaño real. |
| **Probado** | Teléfono simulado 390×844 con densidad 2.75 (y la regresión de siempre). Arrastrar del cajón con toques de verdad, moviendo primero de lado (donde antes se cancelaba): refri, estufa y fregadero, 0 cancelaciones; el refri y el fregadero quedaron justo donde se soltaron y la estufa, que ahí no cabía, en el lugar libre de junto (32 px). De noche, alejando a 0.62 en el jardín y en la recámara: la capa de luz cubre toda la pantalla. Al salir de la casita el mapa, el menú y la barra vuelven a verse, y al entrar otra vez se esconden. De noche sin zoom, la luz cae justo sobre la lámpara y el candil, y con la luz del cuarto apagada la capa oscurece de verdad (brillo promedio de 83 % a 61 %). Recorrido por los siete cuartos en celular parado (390×844), acostado (844×390) y compu (1280×800): 0 errores y 0 imágenes sin decodificar; Mensajes, Vestir, Acomodar, Más, el mapita y las recetas abren bien (en las pantallas anchas se cuentan como «escondidos» los muebles de los otros cuartos, que no se muestran a propósito, igual que en la Fase 77). Arrastrar del cajón en la compu: 3 de 3 justo donde se soltaron. Regresión: casita73 (celular y compu), casita61 (celular y compu), casita72, casita71 y casita70 en verde. |
| **No probado en teléfonos de verdad** | Todo se midió en Chromium sin tarjeta de video: la memoria de video de un teléfono no se puede medir aquí, sólo cuántas capas hay y qué tan grandes son. Los toques fueron simulados (CDP); el caso en el que el navegador cancela el dedo no se puede provocar aquí, así que el seguir con el toque se probó sólo por lectura del código. No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 80: el cuarto en 3D (darle la vuelta para ver las cuatro paredes), sentarse y acostarse de verdad, y dibujos que no se veían

| | |
| --- | --- |
| **Darle la vuelta al cuarto** | Adentro de la casa hay un botoncito «3D» abajo a la derecha (y también en «Más»). Abre el cuarto como una casita de muñecas que giras en la mano: deslizas y gira con su impulso, al soltar se acomoda suavecito; los botones de los lados dan un cuarto de vuelta (también las flechas del teclado); con dos dedos, la ruedita o dos toques se acerca (acercado, el dedo mueve la vista); «Listo» o atrás regresan girando de vuelta hasta quedar de frente. Afuera (jardín y terraza) no aparece, y al entrar a Acomodar se cierra solo. |
| **Cómo está hecho** | `components/casita/vista3d.js`: todo se pinta en **un solo lienzo** (con el 3D abierto hay 20 capas en vez de 57, porque la casita de abajo deja de pintarse). Las medidas son las de verdad: lo hondo del cuarto sale de la perspectiva de la cajita, así cada cosa queda donde está. El piso con su textura, las cuatro paredes con su tapiz y su lambrín, las puertas en su pared, lo colgado en la pared de atrás (con su parte viva tal como se ve: la cortina abierta o cerrada, el cielo de la ventana según la hora, las hojas de la maceta, las iniciales de «Nuestras fotos»), las alfombras acostadas en el piso, los focos colgando a media altura, los muebles con su volumen de verdad desde cada ángulo (las mismas vistas de girar.js, de 22.5 en 22.5 grados, que se preparan de a poquito, primero las que se van a ver) y lo chiquito o redondo de frente. Las paredes de tu lado se bajan (el corte de la casita de muñecas) y se vuelven a subir poco a poco al pasar atrás, sin brincos; en las bajitas, las puertas son un hueco con su umbral. De noche se oscurece y las lámparas prendidas alumbran. |
| **Los monitos en 3D** | Son los de bulto (monito3d.js): caminan moviendo piernas y brazos (nuevo: una pierna adelante y otra atrás), miran hacia donde van, parpadean, y sentados o acostados se ven adentro de su mueble desde cualquier ángulo. |
| **Sentarse, acostarse y pararse** | Antes llegaba de espaldas y de golpe aparecía sentado (tres cuadritos). Ahora: camina hasta enfrente del asiento viendo hacia donde va, se da la vuelta, se agacha y baja hasta el asiento, y se acomoda con un rebotito. En la cama se sienta en la orilla, sube las piernas y se recuesta de ladito. Al irse, primero se para de verdad (al revés: se incorpora, se levanta, voltea y camina hasta donde había llegado) y de ahí sigue el monito de siempre, sin resbalarse desde el asiento. Si le das otra orden mientras se para, termina de pararse y va a la última. Parado enfrente de la cama ya no lo tapa la cobija. Con «menos movimiento» o gráficos al mínimo, como antes (de una vez). |
| **Dibujos que no se veían** | El rastrillo, el trapeador, la aspiradora y el flamenco inflable tenían un atributo repetido (`stroke` dos veces): en la página se veían, pero como imagen no se podían leer y se quedaban sin su versión pixel. Se revisó el catálogo entero (258 cosas): ya no queda ninguno. La pantalla de la tele (y lo vivo de lo que tiene perfil hundido) girada flotaba enfrente del mueble: ahora va a la hondura de su frente. Lo guardado en el teléfono de una vista de frente no traía lo hondo de cada pixel; al sentarse en un mueble así ya no falla: la vista se rehace completa. |
| **Probado** | Prueba nueva de la fase en celular parado (390×844), acostado (844×390) y compu (1280×800): el botón 3D sólo adentro; en sala, cocina, recámara, baño y estudio abre, gira a 90°, 180° y 270° con todas las vistas listas y atrás lo cierra (sin salir del juego); «Más» lo abre; Acomodar lo cierra; sentarse en el sofá y acostarse en la cama terminan de bulto y al irse no queda nada; dos órdenes seguidas mientras se para llegan a la última. 0 errores en las tres. Fotos de cada cuarto en 3D a 45°, 90°, 135°, 180°, 225° y 315°, y de noche; gestos (deslizar con impulso, doble toque, rueda, flechas, Escape) revisados. Un cuadro del 3D tarda de 1 a 7 ms aquí y gira a ~60 cuadros por segundo. |
| **No probado en teléfonos de verdad** | Todo se probó en Chromium con toques simulados. En un teléfono de verdad preparar cada vista girada tarda más (aquí de 3 a 50 ms cada una): la primera vuelta puede mostrar un momento el mueble del ángulo de junto («Preparando la vuelta…») hasta que esté listo. En el celular parado el cuarto entero se ve chiquito (cabe completo); se acerca con dos dedos o dos toques. No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 81: muebles que se nota qué son (con detalle) y el 3D más grande en el teléfono

Se revisó el catálogo entero de frente y girado (hojas de contacto de sala, cocina, recámara, baño, estudio y
decoración) buscando lo que no se reconocía. Se redibujaron cuadrito por cuadrito (`catalogo/muebles81.js`), con luz
arriba a la izquierda, sombra abajo a la derecha, vetas y adornos; lo que hace cada cosa no cambia.

| | |
| --- | --- |
| **La mesa de la cocina** | Antes, un bloque blanco con patitas. Ahora es de madera: canto grueso con su veta, faldón tallado, cuatro patas torneadas y un camino de mesa del color elegido (con su corazón bordado y sus borlitas) que cuelga por enfrente; vista desde arriba, sus tablas y el camino a lo largo, y su florero de tulipanes (se esconde al servir, como antes; los platillos se siguen sirviendo en el mismo lugar). |
| **La mesita de la sala** | Tapa delgada con su canto, cajoncito con jaladera de latón, patas curvas largas y una repisa abajo con revistas; arriba un florerito con su rosa, libros apilados y una carpetita de encaje. |
| **La mesita redonda** | Ya no parece pastel: pedestal torneado con su pie redondo y un mantel corto con pliegues y encaje de ondas; arriba, una velita. |
| **El tocadiscos** | En su mueble de madera con la bocina de tela y los discos guardados de colores; el disco se ve desde arriba (surcos, etiqueta, plato, brazo y perillas). Las notitas siguen saliendo al tocar. |
| **Lámparas, bocina y bote** | La lámpara de pie con pantalla plisada, ribete y borlitas, poste de latón con anillos y base redonda. La de lava con su vidrio del color elegido, su brillo y tapa y base cromadas (la lava sigue moviéndose). La bocina de fiesta con su tweeter, su woofer (late con la música) y su tira de luz. El bote de basura de pedal con su tapa que se abre, costillitas y corazón. |
| **Mesas que giran bien** | Forma nueva «mesa» en girar.js: girada, la tapa, el faldón y la repisa van de lado a lado, las patas en las cuatro esquinas (en todos sus renglones) y lo de en medio de la repisa, en medio. Vistas desde arriba, las tablas son rayitas largas y suaves (las de antes se veían picaditas al girar). |
| **El 3D en el teléfono** | En el celular parado el cuarto se abre ya acercado (antes cabía completo pero chiquito); un dedo de lado a lado siempre gira y, acercado, de arriba abajo mueve la vista; con dos dedos se acerca y se mueve a donde sea; dos toques alejan para verlo completo. |
| **Probado** | Las 258 cosas del catálogo se leen como imagen (sólo «cosita», el comodín vacío, a propósito). Prueba de la Fase 80 en celular y compu: 0 fallas y 0 errores. La mesa nueva sirve los platillos en su lugar y esconde el florero. Fotos de la sala, la cocina y la recámara en la vista normal y en 3D, en celular y compu. |
| **No probado en teléfonos de verdad** | Todo en Chromium con toques simulados. No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 82: más muebles con detalle (consola, puff, silla, excusado) y sentarse en la orilla

| | |
| --- | --- |
| **Lo que se redibujó** | Con la misma revisión en grande de los muebles que vienen de entrada (de frente y girados), en `catalogo/muebles81.js`: la **consola de videojuegos** es una tele retro del color elegido con antenas, perillas y bocina, sobre su mueble con la consolita, el control y los juegos de colores (la pantalla y el jueguito siguen vivos); el **puff** es redondo y acolchonado, capitonado con botoncitos y su ribete, y desde arriba sus costuras al botón de en medio; la **silla de la cocina** es de madera con copete y corazón tallado, travesaños, cojín del color elegido con su botón y patas torneadas con su travesaño; el **excusado** tiene tanque con tapa y palanca cromada, funda esponjosita rosa en la tapa, taza redondita y su pie. |
| **Sentarse en la orilla** | En un asiento sin respaldo (el puff, un banquito) el monito se sentaba en medio y, si el asiento era hondo, las piernas se le metían adentro. Ahora se sienta hacia la orilla de enfrente con las piernas colgando por fuera (monito3d.js). |
| **Probado** | Sentarse en la silla, el puff y el excusado: termina sentado de bulto y se ve bien. Las 258 cosas del catálogo se leen como imagen. Prueba de la Fase 80 en celular parado y acostado: 0 fallas, 0 errores. Fotos del estudio, la cocina y el baño, normal y en 3D. |
| **No probado en teléfonos de verdad** | Todo en Chromium con toques simulados. No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 83: jugar en el 3D (cámara de cerca que te sigue, sin alejarse) y la luz del sol por las ventanas

| | |
| --- | --- |
| **Jugar en el 3D** | El 3D ya no es sólo para ver: tocas el piso y tu monito camina hasta ahí (con un circulito que late donde va); tocas un mueble y lo usa igual que en la vista de siempre (se sienta en el sofá, abre el refri, prende la lámpara…); tocas a tu monito o a tu amorcito y sale su menú donde tocaste; tocas una puerta y la cruza, y el 3D se va con él al otro cuarto. Los paneles de los muebles salen encima del 3D. Si sale a un cuarto de afuera, regresa a la vista de siempre. |
| **La cámara** | De cerca, como la casita de siempre, siguiendo a tu monito suavecito. **No se aleja**: desde ahí sólo se acerca (dos dedos, la ruedita o las teclas + y −). Arrastrar con un dedo mueve la vista para mirar por el cuarto (deja de seguirlo); el botón de en medio, abajo, te vuelve a ver. Girar: los botones de los lados, dos dedos como perilla, las flechas del teclado o, con el mouse, el botón derecho (o Mayúsculas). Al soltar, el giro se acomoda en su ángulo exacto. |
| **Cómo sabe qué tocaste** | Cada cosa que se pinta guarda dónde quedó (con su transformación); el toque busca la de más enfrente y revisa que haya pintado ahí (no su cuadro vacío). Si no hay nada, el toque se lleva al piso del cuarto (al revés de la proyección) y se camina a lo libre más cercano (`irAlPiso` en index.js). |
| **Más bonito** | De día, por las ventanas de la pared de atrás entra la luz del sol y cae en el piso (más larga y naranja en la tarde; si cierras la cortina, no entra). Arriba de las paredes, una moldura con su filo y su sombrita. |
| **Probado** | Prueba nueva (`jugar en el 3D`) en compu, celular parado y acostado: tocar el piso lo hace caminar, tocar a tu monito abre su menú, tocar el sofá lo sienta, arrastrar mueve la vista y el botón lo vuelve a centrar, no se puede alejar (sí acercar), y tocar una puerta lo lleva al otro cuarto con el 3D abierto. Prueba de la Fase 80 en compu y celular: 0 fallas. 0 errores. |
| **No probado en teléfonos de verdad** | Todo en Chromium con toques simulados. No hay cambios en el servidor: no hace falta `librito actualizar`. |

### Fase 84: M.YNTHN se muda a Cloudflare (adiós Termux)

El servidor ya no vive en un teléfono: ahora es un **Worker de Cloudflare** (el proyecto «marissamiamor» que
se despliega solo desde esta rama con `npx wrangler deploy`). En una sola dirección `https://marissamiamor.yonathanpartida8.workers.dev`
están el librito, el editor (`/EditorDev/`), la casita y el servidor (`/api/…`), siempre prendido y gratis.

- **`cloudflare/`**: `servidor.py` pasado a JavaScript, ruta por ruta (las 140): cuentas, sesiones, perfil y foto,
  vincular, latido, chat en tiempo real (stickers, voz, dibujos encima), Dibujar Juntos, detallitos (.zip),
  mesecitos, cositas, mensajitos rápidos, ubicación y lugares, **la casita** (con su espera de 25 s y la voz en vivo),
  la nube (subidas por partes que se pueden seguir), proyectos, publicaciones (se sirven en `/p/<enlace>/`, ya sin
  GitHub) y el panel. Responde **igual** que el de Termux (lo comprobé con la misma prueba contra los dos).
- **Todo se guarda en un Durable Object con SQLite** (las mismas tablas de `servidor.py`, con índices extra para
  que cada consulta lea poquito y quepa en el plan gratuito). Las fotos, stickers, audios y archivos de la nube van
  dentro de la misma base, en pedazos de 2 MB.
- **Sin llaves en el código**: las contraseñas se guardan con PBKDF2 y la llave VAPID vive en la base del Durable Object.
- `servidor.json` lo contesta el Worker (con su propia dirección) y el de GitHub apunta a Cloudflare: el librito, el
  editor y la app de Android lo encuentran solos.
- `servidor/` (Termux) se queda en el repositorio por si algún día hace falta, pero ya no se usa.

### Fase 85: empezar de cero en Cloudflare, Termux apagado para siempre y la casita sin pareja

- **Sin mudanza**: las cuentas de Termux eran de prueba, así que M.YNTHN en Cloudflare empieza vacío y funciona desde
  ya (se quitó el modo «se está mudando», la página para traer datos, `cloudflare/importar.js` y `servidor/mudar.py`).
  El primer administrador es la cuenta del dueño: se crea en el editor («Mi cuenta» → Crear cuenta, usuario
  `yonathanpg`) o en `/panel/`.
- **Termux no vuelve**: `servidor.json` (en GitHub) apunta a Cloudflare con el mismo id del servidor de Termux y una
  generación más nueva. Si el teléfono intenta prenderlo (`librito iniciar` o al encender con Termux:Boot), ve que ya hay
  uno más nuevo, no se prende y se queda marcado como relevado.
- **La casita se juega sin pareja**: si todavía no tienes pareja vinculada, la casita es tuya (el servidor la guarda
  como `a = b = tú`): tu monito camina, se sienta, cocina, recolecta, decora y gira en 3D. No sale el monito de tu
  amorcito ni los mensajitos ni la voz en vivo (eso necesita a los dos), y los textos dejan de hablar de tu pareja.
  Cuando se vinculan, su casita de los dos empieza con la que ya habías decorado.

### Fase 86: la casita flota en el espacio sobre su pedazo de tierra con fósiles (3D y vista normal)

- **En 3D**, la casita está sobre un pedazo de terreno: alrededor de la base asoma el pasto y sus costados son un corte
  de la tierra en pixel art (`texTierra3d` en `texturas.js`): pasto, tierra, barro, arena y roca con grietas, raíces,
  piedritas y, enterrados, **esqueletos de dinosaurio enteros** (uno de cuello largo y un T-rex, dibujados con su
  columna, costillas, patas y cráneo), cráneos sueltos, amonitas, un pez fósil, huesitos, un cofre con monedas, una
  botella con su carta, el gnomo, gusanitos y cristales rosas y azules. Cada costado de cada cuarto sale siempre igual
  y distinto a los demás. Lo hondo se pierde en lo negro, así que nunca se ve dónde termina.
- **Arriba y a los lados, el espacio** (`espacio3d.js`): fondo negro con estrellas en pixel que titilan (en tres capas
  que se mueven distinto al girar, para que se sienta hondo), nebulosas suavecitas que respiran, motitas de luz que
  suben y, de vez en cuando, una estrella fugaz. Es un lienzo aparte que siempre cubre toda la pantalla: acerques,
  gires o muevas la cámara, no hay bordes ni recortes. Con «movimiento reducido» se queda quieto; en gráficos bajos,
  menos estrellas, sin motitas y a menos cuadros.
- **En la vista normal** también: detrás de la casita está el mismo espacio (a los lados en la compu o el teléfono
  acostado, arriba del techo y al alejar con dos dedos) y debajo del cuarto sigue la tierra con sus fósiles, que se
  acerca y se aleja junto con la casita y se pierde en lo negro.

### Fase 87: bloques de amor en el editor

- **Adiós a los bloques formales** (precios, logotipos, preguntas frecuentes, llamada a la acción…). El panel
  «Bloques» ahora trae **20 pedacitos de página de amor**, en cinco grupos: *Para empezar* (Portada de amor,
  Dedicatoria, Cartita), *Nuestros recuerdos* (Foto polaroid, Tú y yo, Nuestra historia, Nuestras fotos, Nuestro
  video, Nuestra canción), *Lo que siento* (Razones por las que te amo, Frase bonita, Días juntos, Nuestras promesas,
  Cupones de amor), *Sorpresas* (Pregunta especial con su «¡Sabía que dirías que sí!» escondido, Sorpresa escondida
  con candado) y *Para cerrar* (Firma, Separador de corazón, Antes / Sigue, Final bonito).
- **Textos informales**: «Escribe algo lindo aquí», «Texto lindo aquí», «Mi amor:», «Tu nombre», «Vale por un abrazo
  de oso»… para que se cambien tocando dos veces.
- **Más bonitos**: letra manuscrita (Dancing Script) para los títulos y Quicksand para lo demás, tarjetitas rosas con
  esquinas redondas, bordes punteados tipo cupón, sombra suave en la polaroid inclinada, corazoncitos, lazos, sobres,
  anillo y brillos. Todo toma el color de acento del librito.
- **Miniaturas nuevas** en el panel: cada bloque se dibuja en rosita con su adorno (corazón, sobre, lazo, polaroid…).
- Cada bloque se pone en el lugar libre más cerca del centro de lo que estás viendo, como un grupo, y se deshace de
  un solo toque.

### Fase 88: remasterización de los paneles del editor

- **Diseño nuevo, moderno y lindo** (`styles/remaster.css`) en Recursos, Elementos, Texto, Pasar página, Músicas,
  Imágenes, Videos, Al tocar e Interactivo (y de paso en todos los paneles del riel): tarjetas suaves con sombra
  rosada, iconos dentro de burbujitas de color, botones redonditos con degradado, títulos de sección con su rombito
  de color y una flechita en círculo, chips y buscador en forma de píldora, y las tarjetas entran una tras otra.
  Funciona en modo claro y oscuro; con «movimiento reducido» no se mueve nada. Los estilos Retromylove y Baddie
  conservan su look (el remaster es del estilo de siempre; las piezas nuevas toman sus colores).
- **Cada panel abre con una frasecita linda** y su dibujito («Dile lo que sientes con la letra más bonita»…).
- **Cuando algo está vacío** ya no sale un renglón gris: un corazoncito que late con una frase (sin fotos, sin
  videos, sin canciones).
- **Texto**: las muestras enseñan exactamente lo que se pone (Mi amor, Te amo, Mi amor:, mi persona favorita…) y hay
  tres estilos nuevos: Romántico (Great Vibes), Cartita (Dancing Script) y Dulce (Pacifico). Las **letras ahora se
  tocan**: si hay textos elegidos les cambia la letra; si no, pone un «Texto lindo aquí» con esa letra.
- **Elementos**: «Dibujar a mano» es una tarjeta que dice si estás dibujando; el color y el grosor están en la
  barrita del lápiz (que recuerda tu color). Marquitos, tarjetitas y stickers dibujados con su propia sección.
- **Imágenes**: tarjeta grande para subir fotos y cuatro fichas (Marco vacío, Polaroid, Álbum, Carrusel) con lo que
  hace cada una; «Tus fotos» con cuántas hay.
- **Videos**: tarjeta para añadir, lista con botón «Poner» y tres consejos.
- **Músicas**: la canción de la página como un disquito que gira cuando hay canción.
- **Interactivo**: seis fichas para añadir: Pregunta especial y Sorpresa escondida (los bloques de amor), Botón,
  Álbum, Carrusel y Botón de música; y «Cómo hacer una sorpresa» en tres pasos numerados.

### Fase 89: la estela sale del objeto, interfaz más fina y sonidos que no se parecen

- **La estela de pintura al arrastrar ya no deja un rectángulo blanco.** Antes, para no pintar encima del objeto,
  borraba un rectángulo del tamaño de su caja (y con un sticker transparente se veía la hoja blanca recortada).
  Ahora el lienzo de la pintura vive **dentro de la hoja, justo debajo de lo que arrastras**: la estela sale de
  detrás del objeto con su forma de verdad (se ve por los huecos de un sticker), lo que está encima en la hoja
  queda encima, y la pintura se queda en el papel (no se sale de la hoja). Más ancha y nítida a cualquier zoom.
- **Interfaz más fina** (estilo de siempre, claro y oscuro): manijas blancas con borde de color y sombra suave,
  botón de girar con degradado, halito alrededor de lo elegido; las barritas flotantes de la derecha, el menú de
  lo elegido (copiar, cortar, borrar…) y la barra de abajo ahora son de vidrio suave con esquinas redondas, y lo
  activo se pinta con degradado.
- **Cada sonido es muy distinto** (`node herramientas/sonidos-editor.mjs`): antes casi todos eran el mismo
  toquecito de ~1000 Hz. Ahora cada interacción tiene su instrumento: gotita, marimba, kalimba, pop de pegatina,
  burbujas, papel, arpa, bloquecitos de madera, candado, varita mágica, «boing», cajita de música, campanitas,
  hojas que se pasan o se rompen, viento, trinquete, globito, cristal… (comparados uno contra otro con su huella
  de sonido para que no queden pares iguales).
- **Cada sonido, con su nombre, para cambiarlo**: Herramientas → Sonidos del editor → «Escuchar y cambiar cada
  sonido». Los 96 sonidos agrupados (Tocar y elegir, Mover, Organizar, Dibujar, Avisos, Menús, Páginas, Música,
  Detallitos, Mensajitos, la abejita), cada uno con cuándo suena, su instrumento y su nombre de archivo; un
  buscador, escucharlo, «Cambiar» (un sonido tuyo de hasta 8 segundos, sólo en ese aparato) y «De siempre».
  Para todos los aparatos sigue valiendo poner un archivo con ese nombre en `assets/sonidos-editor/`.

### Fase 90: objetos de código en la casita (HTML5 y SVG) con física por material

- **Carpeta nueva: `assets/objetos-codigo/<lugar>/`** (sala, cocina, recamara, bano, estudio, terraza, jardin, cositas,
  adornos, plantas, pared, limpieza). Dejas UN archivo y sale solo en «Acomodar» de la casita, en esa categoría (y
  primero, con su etiqueta). La lista (`indice.json`) la arma `node herramientas/objetos-codigo.mjs` y, sola, la acción
  de GitHub «Objetos de la casita» cada vez que subes algo ahí.
- **El nombre lleva puntitos: `nombre.material.html`** (o `.svg`). Material: `vidrio` (se rompe si se cae aunque sea
  poquito o si lo patean corriendo; deja vidrios que se barren; tiene un destellito de cristal), `decoracion` (se patea
  y rueda, si es alta se vuelca, si cae de alto se rompe), `mueble` (pesado: no se patea ni se rompe, retumba al caer;
  si es muy alto y delgado, un golpe en la pared lo puede tumbar). Extras: `.brilla` (brilla y de noche alumbra),
  `.pared` (se cuelga) y `@150` para su alto. Dentro del `.html`: `<title>`, `<meta name="tamaño" content="120x160">`,
  `<meta name="casita-brillo" content="#ff8fbf">` y, para un mueble, `<meta name="casita-encima" content="24">`.
- **Un `.html` corre VIVO dentro del objeto** (CSS, JavaScript, canvas, efectos, brillos), en un marco aislado
  (sandbox sólo con scripts: no puede tocar la casita, tus datos ni la página), con fondo transparente, del tamaño del
  objeto, y sólo mientras se ve (en «Máximo rendimiento» se queda en su foto). Se entera de lo que pasa:
  `<html data-on="si|no" data-noche="si|no" data-toque>` y el evento `casita`. Tocarlo lo prende o lo apaga.
- **Su foto** (para el cuarto en 3D, la miniatura de «Acomodar» y mientras carga) la saca el mismo objeto (copia lo
  que dibujó, con sus canvas) y entra sólo como imagen. Un `.svg` es su propio dibujo (con sus animaciones).
- **Se porta como todo lo demás**: se pone, se mueve, se voltea, se tira, se rompe, se levanta, se chuequea en la pared,
  brilla y se ve en 3D. Tres ejemplos para copiar: `sala/lampara-de-lava.vidrio.brilla.html`,
  `pared/corazon-neon.decoracion.brilla.html` y `recamara/ropero-de-estrellitas@170.mueble.svg`.
- **Mejoras de calidad (para todas las cosas de la casita):**
  - Lo que se rompe **se parte de verdad**: su mismo dibujo se corta en pedacitos que salen volando desde donde pegó,
    caen con su peso, rebotan y se apagan (luego quedan los vidrios de siempre). También lo que cae de muy alto.
  - **Cada cosa cae según lo que es**: lo pesado casi no rebota, retumba («pum»), levanta polvito y cimbra un poquito
    el cuarto; lo de vidrio tintinea; lo blandito hace «boing»; lo demás, «toc» (antes todo hacía «boing»).
  - Arreglado: el servidor guardaba sólo 24 letras del tipo de cada cosa, y una cosa tuya con nombre largo
    desaparecía al sincronizar; ahora las claves son cortas y siempre iguales (y el servidor guarda hasta 40).
  - Arreglado: en el 3D, lo tuyo colgado en la pared se dibujaba dos veces, corrido 4 pixeles; y si una imagen no se
    dejaba leer, tocar las cosas en el 3D se volvía impreciso para siempre.

### Fase 91: objetos de juego (como el televisor 3D con `window.TV`)

- **Tu televisor (`sala/TV.Mueble.html`) ya es un objeto de la casita**: mueble de la sala, vivo, con sus barras de
  color, su luz verde y sus antenas.
- **Objetos de juego, para todos los que vengan así**: si el `.html` trae un control global (`window.TV`,
  `window.OBJETO` o cualquier objeto con al menos tres de `hideUI`, `setSmooth`, `on`, `off`, `toggle`, `isOn`,
  `setRotation`…), la casita lo usa sola:
  - arranca como `?game=1` (`hideUI()` y `setSmooth(false)`): dentro de la casita no hay dirección con parámetros, así
    que lo hace ella; y el archivo puede revisar `window.CASITA`, que ahí siempre existe;
  - tocarlo lo prende o lo apaga con `on()`/`off()` (y se guarda y lo ve tu amorcito);
  - girarlo en «Acomodar» lo gira de verdad con `setRotation(0/90/180/270)`, con una vuelta suave (antes los objetos de
    código no se giraban).
- **Lo hecho para una pantalla grande ya cabe**: si el archivo no dice su tamaño (`<meta name="tamaño">`), se dibuja en
  600×600, la casita mide lo que de verdad dibuja y lo achica para que quepa en el objeto, parado en su base y con el
  ancho de su forma. Su foto (3D y «Acomodar») se recorta igual.
- El nombre sale de su `<title>` sin la descripción: «Televisor 3D · Objeto para juego» → «Televisor 3D».

### Fase 92: los objetos de código completos, con luz, con sus lados en 3D y para verlos en grande

- **Arreglado: la foto de un objeto HTML salía mal o no salía.** (1) Un comentario con dobles guiones
  (`<!-- ---- -->`, como los del televisor) rompía la foto, así que se veía otra cosa; ahora se quitan los
  comentarios antes de la foto. (2) Las caras de atrás de lo hecho en 3D con CSS (`backface-visibility: hidden`) se
  pintaban encima: de frente se veía la espalda; ahora el ayudante mide hacia dónde mira cada cara y deja sólo las que
  se ven. (3) La foto con el objeto girado ya no espera un cuadro de animación (el marco escondido no los recibe).
  Nunca se ve su interfaz de controles: arranca como `?game=1`.
- **En 360 cambia de lado**: un objeto de juego que gira saca su foto desde 8 lados (cada 45°). En el cuarto en 3D se
  ve el lado que da a la cámara (su giro más el del cuarto), y en la casita, cuando no está vivo, su foto del lado al
  que lo giraste.
- **Toma la luz del juego**: de tarde, tibio; de noche, más oscuro como lo demás (y apagado, todavía más). Lo que se
  prende (como la tele: tiene `on`/`off`) es luz: tiene su halo de su color mientras está prendido, un destello al
  prenderlo, y de noche alumbra alrededor y no se oscurece.
- **Verlo en grande en «Acomodar»**: cada objeto de código trae su botón «Ver»: una ventanita con el objeto vivo y,
  si se puede, «Apagar/Prender», «Girar» (45°) y «Dar la vuelta» (gira solito), más «Ponerlo aquí».

### Fase 93: la lavadora (y todo objeto de juego) con sus ángulos exactos, su tamaño y en el piso

- **Sólo los 4 lados exactos** (0°, 90°, 180° y 270°), como los demás muebles: se quitaron las fotos de 45° (salían con
  caras despegadas). En el cuarto y en el 3D se usa el lado más cercano; «Girar» en la vista en grande también va de
  90 en 90.
- **Las fotos de cada lado salen bien aunque las caras no digan `backface-visibility`**: se quita cada cara 3D que mira
  hacia atrás (y ya no el contenedor que gira entero, que dejaba en blanco la foto de lado y de espaldas).
- **Toca el piso**: su sombra borrosa (lo que tiene `blur` o se llama shadow/sombra) ya no cuenta como parte del objeto;
  lo de abajo de su dibujo queda justo en el piso, en la casa y en el 3D. Arriba y a los lados un margencito para que no
  se corte.
- **Objetos que se ponen a funcionar** (con `start()`/`stop()`, como la lavadora): tocarlos los prende o los detiene
  (con su sonido de lavadora), en vez de prender/apagar; en modo juego también se llama `setInteractive(false)`.
- **Lo que venga fuera de la página no se ve**: si el archivo trae una explicación antes de `<!DOCTYPE>` o ``` al
  final (como al copiarlo de una IA), sólo se usa de `<!DOCTYPE` a `</html>`.

### Fase 94: el 3D de cuatro direcciones (y el isométrico, archivado)

- **El 3D isométrico se archivó**: el que se abría en diagonal (45 grados) y se giraba libre quedó tal cual en
  `components/casita/archivo/3d-isometrico/` (con su LÉEME que explica cómo volver a usarlo con un solo cambio en
  `index.js`). El juego ya no lo carga.
- **El 3D nuevo mira siempre de frente**, con la misma cámara de la casita de siempre: se abre de frente y sólo cambia
  de pared en cuartos de vuelta exactos (0, 90, 180 y 270 grados), con un fundido suavecito; nunca pasa por la diagonal.
  Las flechas de abajo, las del teclado, girar dos dedos como perilla (una pared por gesto) o arrastrar con el botón
  derecho del mouse cambian de pared. Un dedo sigue moviendo la vista, y «Listo» regresa al cuarto de siempre.
- **Los objetos tienen acción en el 3D**: al tocar un objeto de código (la lavadora, la tele…) hace lo suyo, y en el 3D
  se ve como está de verdad: el 3D le pide su foto al objeto vivo (del lado que se ve), justo después de tocarlo, seguido
  mientras está funcionando y, si no, de vez en cuando. Al cerrar el 3D cada objeto regresa a su giro.

### Fase 95: lista para Google Play, con notificaciones y permisos nativos

- **Para Google Play**: el flujo `.github/workflows/apk.yml` ahora hace también el **AAB** (lo que se sube a Play),
  para **Android 16** (`targetSdk 36`, plugin de Android 8.13.2) y revisa la app con lint. La guía completa (crear
  la llave, los secretos, Play Console y sus formularios) está en `android/PLAY-STORE.md`.
- **Firma sólo con tus secretos**: ya no hay ninguna contraseña escrita en el código ni llave en la caché. Sin los
  secretos `ANDROID_KEYSTORE_B64` y `ANDROID_KEYSTORE_PASS` se construye sin firmar y no se publica.
- **Notificaciones nativas sin Firebase** (la app no lleva llaves): el servidor guarda los avisos en el buzón de
  quien tiene la app (`GET /api/avisos`, con espera de hasta 25 s) y la app los recoge cada ~15 minutos o **al
  instante**. Cada tipo tiene su canal de Android (Mensajitos, Toques y «te amo», Lugares, Casita y Mesecitos).
  Tocar un aviso abre la app en esa parte.
- **Permisos del teléfono** (Configuración, sólo dentro de la app): notificaciones, ubicación, ubicación todo el
  tiempo, sin límite de batería, cámara y micrófono, cada uno con su botón; «Avisos al instante»; «Compartir mi
  ubicación con la app cerrada» (servicio con su notificación fija, sigue al reiniciar el teléfono); «Probar un
  aviso» y «Ajustes del teléfono». En la web y en el APK viejo no aparece nada de esto.
- **Atrás** con la animación de Android 16, y un error viejo arreglado (salir de un video a pantalla completa con
  «atrás» tronaba en Android 7).

### Fase 96: monitos más detallados, pelo de los cuatro lados, física de verdad, acomodar en 3D y el sol en pixel

- **Objetos con sus vistas en varios archivos**: `lavamanos.mueble.html`, `lavamanosVistaLateralIzquierda…`,
  `…VistaTrasera…` y `…VistaLateralDerecha…` (o `-vista-izquierda`, `.vista-atras`…) se juntan en UN objeto: al girarlo
  (y en el 3D, desde cada pared) se usa el archivo de ese lado; si falta un lado, se usa el otro reflejado. Lo que ya
  estaba puesto con el nombre de una vista sigue funcionando (alias). Tocar un objeto que no trae control (como el
  lavamanos) lo «toca» de verdad (le abre el agua).
- **Acomodar dentro del 3D**: el botón nuevo (lápiz) prende «Acomodar»: tocas algo para elegirlo, lo arrastras por el
  piso (no se mete en otro mueble: si no cabe se ve en rojo), y su barrita lo gira, lo voltea o lo quita. Jugando,
  dejar el dedo encima de una cosa la agarra de una vez. Se guarda y se deshace como en «Acomodar» de siempre.
- **Monitos más detallados, sin dejar de ser pixel**: se siguen diseñando en la rejilla de 25 × 41 y al final se pasan
  a una rejilla fina del doble con Scale2x (orillas redonditas), con el contorno delgado, ojitos con pupila y dos
  brillitos, cejas finas, boquita sonriente, mechones en el pelo, lentes delgaditos, costuras, pliegues de la falda,
  raya del pantalón y agujetas. La espalda de la ropa ya no lleva el dibujito de enfrente. Cada parte es un solo
  trazo por color (de ~2500 cuadritos a ~300 elementos: más ligero que antes).
- **El pelo coincide de los cuatro lados**: de lado (derecha e izquierda), de frente y de espaldas. La cola alta y la
  trenza son una sola (al centro, atrás), el chongo uno solo arriba, el pelo largo es una cortina entera de espaldas,
  y el afro, el bob, los picos, el copete y el chinito conservan su forma; el rapado se ve rapado.
- **En el 3D**, el monito se pinta al doble de resolución con la cabeza fina (los mismos ojitos y el mismo pelo).
- **Animaciones**: respira quietecito, el pelo de la espalda se mece al caminar, y parpadea natural (a veces dos veces).
- **Física de verdad** (`trayecto` en fisica.js): lo que cae o avientas se simula (gravedad, rebotes según el material,
  el golpe le quita velocidad, fricción, lo redondo rueda según su tamaño y lo demás se asienta tambaleándose) y se
  anima con keyframes; cada rebote suena más quedito.
- **El sol de la ventana en pixel**: un haz tenue sobre la pared y el charco de luz en el piso con la sombrita de la
  cruz, en escalones y tramado; naranja en la tarde y luz de luna de noche.

### Fase 97: tamaño real de los objetos de código, sin flotado, 3D con los gráficos de siempre y más resolución

- **Sin flotado**: el monito ya no se desliza de lado ni se mece cuando está quieto (se quitaron el «respiro», el
  vaivén del peso y el del pecho). Quieto sólo parpadea y mueve los ojitos un pixel de vez en cuando; el pelo se
  mueve apenas al caminar.
- **Cada objeto de código mide lo que debe**: la tabla `ALTOS` de `codigo-nombres.js` dice qué tan alto es cada cosa
  según su nombre (un lavadero o lavamanos ~128 px y con su llave y espejo ~188, una lavadora 124, un refri 216, una
  tele 140, una cama 136, una taza o florecita chiquitas…) y el ancho sale de su dibujo. `herramientas/objetos-codigo.mjs`
  la aplica al armar el índice (`altoDado`, `altoConTodo`); si el dibujo resulta más alto que ancho se usa el alto
  completo.
- **El 3D es la misma casita con otra cámara**: el monito en el 3D es su mismo dibujo (el SVG animado: camina,
  parpadea, se viste igual), visto de frente, de lado o de espaldas según hacia dónde camine y hacia dónde mire la
  cámara; y los objetos de código siguen vivos (su página aislada corre adentro: tocar la lavadora la prende, tocar
  el lavamanos le abre el agua, y al girar la cámara se usa la vista de ese lado). Por dentro el 3D se pinta en capas
  (canvas) y lo vivo va entre ellas, así lo de adelante tapa lo de atrás. Hasta 3 objetos vivos a la vez.
- **Más resolución en los muebles**: el dibujo final de cada mueble se pasa al doble con Scale2x (orillas redondas,
  sin perder el pixel) y con un contorno más delgado. Las vistas guardadas se rehacen solas (versión de vistas 97).
- **Contorno con luz** (monitos y muebles): la orilla de arriba/izquierda es más clara y la de abajo/derecha más
  oscura, como en el pixel art a mano.
- **Reflejos**: en piso de madera, madera clara, mosaico o duela el monito se refleja de cabeza y se apaga en
  escalones (desde «Equilibrado»; en Ultra ya no sale el reflejo viejo encima). La ventana, la tele, los espejos y
  la pecera tienen un destello que cruza su vidrio de vez en cuando.
- **Rayos de sol más bonitos**: el haz entra por los dos vidrios (con la sombra del marco), trae dos rayitas más
  brillantes, se apaga tramado y en el piso deja los cuatro vidrios con la cruz y el centro más calientito; dorado de
  día, naranja en la tarde y luz de luna de noche. Se corrigió que de tarde/noche la imagen se repetía por la pared.
- **Posprocesado de color** (desde «Calidad»): una capa de color suave sobre el mundo (cálida de día, dorada en la
  tarde, azulada de noche; más suave mientras acomodas).

### Fase 98: mejores poses, y el sofá y el aire acondicionado con sus APIs

- **Poses del monito de bulto** (sentado, acostado, tina, columpio): ahora tiene codos. Sentado pone las manitas en
  las piernas (antes quedaba tieso con los brazos colgando); en la tina se recarga hacia atrás; en el columpio se
  agarra; acostado se acurruca con las manos al pecho y la cabeza descansa sobre la almohada (antes se hundía y sólo
  se veía el pelo). En la alberca inflable se mete al agua. Se corrigió que los costados de brazos y piernas salían
  del color del contorno (el «bloque café» en la tina): el contorno con luz de la Fase 97 ya se reconoce. El monito de
  bulto también lleva el contorno con luz.
- **Objetos de código con API** (`assets/objetos-codigo`): si la página expone un objeto con funciones como
  `setView`, `setColor`, `getSeatAnchors`, `setOccupied`, `getPillows`/`setPillowPos` o `setPower`/`setMode`, la
  casita las usa:
  - se esconde su interfaz de prueba (`setUIHidden`) y su sonido propio;
  - su tamaño se mide por lo que de verdad pinta su canvas (sin el fondo transparente);
  - gira con sus 4 vistas (`setView`), a la misma escala en todas;
  - sus colores (los de su paleta) salen en la barrita de «Acomodar» y en «Ver»;
  - si tiene asientos, tocarlo es sentarse donde él dice, y avisa quién está sentado (`setOccupied`: el cojín se
    hunde y empuja las almohadas);
  - sus almohadas se arrastran con el dedo, jugando, con su propia física, y quedan guardadas (y le llegan a tu amorcito);
  - lo que tiene modos (el aire): cada toque cambia apagado → frío → calor → ventilador.
- **Sofá Chesterfield** (243 × 124, 3 plazas) y **Aire acondicionado** (en la pared, 120 × 40, por su nombre: la
  tabla `ALTOS` ya sabe de «aire acondicionado / minisplit» y lo cuelga). Los nombres ya no dicen «Pixel Art 4D».

### Fase 99: todo se ve bien al sentarte y al cambiar de vista, y muebles más bonitos

- **Sentado en un objeto de código (el sofá) desde cualquier lado**: en el 3D el monito sentado ya no sale «parado» a un
  lado del sofá: se ve desde donde está la cámara (de frente, de perfil o de espaldas), su lugar gira con el mueble, y
  de lado o por detrás el sofá va enfrente (el respaldo y el descansabrazos lo tapan; sólo asoma la cabeza). En la
  casita igual: con el sofá girado, el monito queda detrás de su respaldo; de frente, encima del asiento.
- **Lo de atrás de un objeto vivo ya no desaparece**: un filtro de color (el tono de la tarde o de la noche, el brillo,
  la sombra al cargarlo) sobre el marco de un objeto de código hacía que el navegador lo dibujara como si tapara todo
  lo de atrás (el tocadiscos, el monito detrás del sofá). Ya no se le pone filtro al marco: su tono de tarde y de noche
  va adentro de su página (`data-hora`), y lo que está prendido y alumbra no se oscurece.
- **Gabinetes cerrados en el 3D**: el fregadero y las barras salían en el 3D con lo de adentro (todo oscuro, como
  abiertos); ahora se ven con sus puertas verdes, y lo de adentro sólo si los abres.
- **Tina nueva**: borde enrollado con brillo, panza con volumen y reflejo, franja con corazón, patas de garra de latón
  y un patito de hule en la orilla.
- **Silla del comedor con fondo de verdad** (58 en vez de 32): de lado ya no es una tira, se ve el respaldo atrás, el
  asiento y las patas. En una casita nueva, las sillas ya nacen viendo a la mesa (y el monito se sienta viendo a la
  mesa). En tu casita puedes girarlas en «Acomodar».
- Las vistas guardadas se rehacen solas (versión de vistas 99).

### Fase 100: diez muebles nuevos, detallados, animados e interactivos

En `catalogo/muebles100.js`, dibujados cuadrito por cuadrito en el mismo pixel con volumen de los muebles de siempre
(se ven bien en la casita, girados y en el 3D), con lo que se mueve en cuadros y su etiqueta de «nuevo» en Acomodar:

| Mueble | Dónde | Qué hace al tocarlo |
|---|---|---|
| Máquina de chicles | Cocina | Vas, giras la manija y cae un chicle a tu mano. Colores para su cuerpo. |
| Carrito de palomitas | Cocina | Se prende: la vitrina se ilumina, las palomitas brincan («pop pop») y te da tu bolsita. |
| Mecedora | Sala | Te sientas y se mece contigo (con su mantita tejida en el respaldo). |
| Acuario de medusas | Sala | Medusas que laten y suben, burbujitas; siempre alumbra azulito de noche. Tocándolo, brillan más. |
| Ventilador de pie | Sala | Apagado → 1 → 2 → 3: las aspas giran más rápido y sale el airecito. |
| Proyector de estrellas | Recámara | Prendido, su cúpula brilla y el cuarto se llena de estrellitas que titilan y giran. |
| Tipi | Recámara | Se prenden sus foquitos y te sientas en su cojín de la entrada (es un cono: redondo desde todos lados). |
| Futbolito | Estudio | Juegas una partida: la pelotita vuela, «tok tok», ¡gol! (o casi) y suma diversión. |
| Fuente de chocolate | Cocina | Se prende y corre el chocolate; luego te da una fresa con chocolate; el siguiente toque la apaga. |
| Lámpara de luna | Recámara | Apagada → luna llena → media luna → creciente. |

- Cosas nuevas para la mano (se comen): palomitas, chicle y fresa con chocolate (`bocaditos.js`, `comida.js`).
- Un lugar «en el suelo» (`suelo: true`): el monito se sienta enfrente del mueble (el cojín del tipi) sin medir un
  asiento arriba de él.
- El cielo de estrellas del proyector es su propia capa por cuarto (`.ca-estrellas-cuarto`).

### Fase 101: pocas cosas, útiles y con mucho detalle

En `catalogo/muebles101.js`, más grandes que los muebles de antes para que se vean sus detalles (en pixel con volumen:
se ven en la casita, girados y en el 3D), y cada una sirve para algo:

| Cosa | Dónde | Para qué sirve |
|---|---|---|
| Despensa | Cocina | Repisas llenas (frascos de pasta, frijoles y galletas, cereal, latas, pan, aceite, frutero, huevos, miel y canastas de mimbre) con su tira de luz. Tocándola, tu monito saca algo de comer (manzana, plátano, galleta, cuernito, dona o uvas): baja el hambre al comérselo. 5 colores. |
| Garrafón de agua | Cocina | Garrafón con burbujas que suben, llave fría y caliente, charolita, conitos de papel y lucecitas. Tu monito se sirve (sale el chorrito) y se lo toma: sube la sed (+34). |
| Robot aspiradora | Limpieza | Tocándolo va y viene por el cuarto con sus cepillos girando y su luz verde, y se lleva el polvito de todo el cuarto (como barrer, pero solito). 5 colores. |
| Sillón reclinable con masaje | Sala | Respaldo de tres rollos acolchonados, brazos, control remoto. Sentado, sube el reposapiés y vibra con sus ondas: sube el sueño (a la mitad que la cama) y la diversión. 6 colores. |

- El carrito de palomitas y el tipi ya no salen en Acomodar (`cat: "oculto"`); si ya estaban puestos, siguen funcionando.
- El sillón dice `descansa: true` y `necesidades.js` lo cuenta como descanso.

### Fase 102: el sillón grande y la cama, pulidos

- **El sillón grande de la sala** (`catalogo/muebles102.js`) es pixel art cuadrito por cuadrito. Tiene respaldo
  capitonado, brazos enrollados con su espiral, un cojín con corazón, una mantita tejida con flecos y patas torneadas.
- **La cama** (`catalogo/muebles78.js`) tiene ahora:
  - cabecera capitoné con un corazón;
  - colchón acolchado y almohadas de olán con un corazón bordado;
  - sábana doblada y cobija con pespuntes en rombo y orilla de encaje;
  - marco de madera con veta y un corazón tallado.
- **En el 3D**, quien duerme queda debajo de la cobija, como en la casita. Antes dormía encima de ella.

### Fase 103: sentarse de verdad (poses, contacto y las cuatro direcciones)

- **El volumen de los asientos.** De lado, el descansabrazos tapa la cadera y los muslos de quien está sentado.
  - El sillón grande trae su volumen dibujado a mano. Sus brazos bajaron a la altura del codo.
  - Los demás asientos tienen sus medidas en `catalogo/asientos.js`: dónde está el cojín, qué tan anchos y altos son
    los brazos y si tienen respaldo.
  - En `girar.js`, los brazos de esos asientos van de enfrente hasta atrás. Antes iban sólo atrás, como el respaldo.
  - Lo que no trae medidas se adivina de su dibujo y de sus lugares.
- **El monito se apoya** (`monito3d.js`, `sentarse`). Del volumen del mueble se sabe qué hay debajo de cada punto:
  el cojín, los brazos, el respaldo o el piso.
  - La cadera descansa en el cojín y la espalda en el respaldo.
  - Las piernas se buscan grado por grado para que nada se meta en el mueble y los pies queden en algo:
    - en el piso;
    - en el cojín, en un sofá hondo, con las rodillas arriba (como en la foto de referencia);
    - colgando con la rodilla en la orilla, si de plano no alcanzan.
  - Si tiene que recorrerse hacia la orilla, se recarga para atrás hasta tocar el respaldo.
  - Las manos se calculan (hombro, codo y mano) para llegar a las rodillas, a la panza o al descansabrazos.
  - Hay una sombrita de contacto donde se apoya.
- **Sentado en el piso** (el fuerte de cobijas, el tipi): enfrente del mueble, recargado en él, con los pies en el piso.
- **Posturas.** Al tocar a tu monito sentado se abre su menú con las posturas que se pueden en ese mueble:
  - normal, abrir las piernas, cruzar la pierna, estirar las piernas, recargarse en el brazo, echarse para atrás,
    inclinarse, sentarse de lado (la espalda en el descansabrazos);
  - acostarse a lo largo del sofá, si el otro lugar está libre.

  Para eso el monito de bulto tiene huesos nuevos: cada pierna y cada brazo aparte, rodillas hacia afuera, pierna
  cruzada y ladearse.
- **Cambiar de postura.** El cambio es poquito a poco, en cuadritos. Sentado un ratito, también se acomoda solito y
  luego vuelve; si tú escogiste la postura, ésa se queda.
- **Pararse.** Primero se echa para adelante, baja los pies del cojín y luego se levanta.
- **Las cuatro direcciones.** Todo es el mismo monito de bulto con la misma proyección que el mueble, así que de
  frente, de espaldas, a la izquierda y a la derecha la pose es la de verdad, en la casita y en el 3D.
- **Tu amorcito ve la postura que escoges.** Para eso hay que volver a publicar el servidor: `cloudflare/rutas/casita.js`
  ahora guarda `postura`.
- `VER_VISTAS` pasó a "103": las vistas guardadas en el teléfono se rehacen una vez.

### Fase 104: el libro, el mueble con cajoncitos y la ventana nueva (con sus API)

- **El ayudante de los objetos de código** (`catalogo/codigo.js`) reconoce cuatro tipos de objeto por sus funciones:
  - **libro**: `open`, `close`, `nextPage`;
  - **cajoncitos**: `openDrawer`, `closeDrawer`;
  - **ventana**: `setWeather`, `setTime`;
  - **mesa o tapa**: `getSurfaceAnchors`.

  Los sonidos de los objetos van callados, porque suenan los de la casita. Su decoración de muestra no sale (nada de
  galletas ni tazas encima).
- **El libro**:
  - Al tocarlo se abre o se cierra.
  - Cada libro que sacas del librero tiene su color. Al soltarlo es el libro de código: cae, rebota (`bounce`), se
    patea, se carga y no se rompe.
- **El mueble con cajoncitos**: al tocarlo sale su menú.
  - Guardas en un cajón lo que traes en la mano, o sacas lo que guardaste. El cajón se abre y se cierra de verdad.
  - Lo guardado vive en el mueble (`e.caj`) y tu amorcito lo ve igual.
  - Lo de comer también se puede dejar encima.
- **Mesas**: lo de comer que traes en la mano (una galleta, una fruta) se deja encima de la mesa, en un lugar libre.
  Los platillos se sirven como siempre.
- **Mesas de código**: un objeto de código con `getSurfaceAnchors` se vuelve mesa, con los mismos lugares para
  platos.
- **La ventana nueva** reemplaza a la de siempre en todos los cuartos, también a las que ya estaban puestas.
  - Su nombre lleva `.fijo`: va fija en la pared y no se arrastra ni se cae.
  - Sigue la hora de la casita (la de verdad, o día, tarde y noche) y su clima: lluvia, tormenta y tormentota con
    relámpagos al mismo tiempo que la casita.
  - Su velita se prende de tarde y de noche.
  - Al tocarla, sus cortinas se cierran o se abren (`e.cerrada`, como antes).
- `codigo-nombres.js` entiende el extra `.fijo` y quita las medidas del título («Ventana Acogedora en (184×156)» →
  «Ventana Acogedora»).

### Fase 105: el monito mejor dibujado (volumen con color, anatomía y su bulto redondo)

- **Volumen con color** (`monito.js`, `volumen` y `rampaDe`). Cada parte del cuerpo se sombrea en la rejilla fina
  como un volumen redondo, con la luz de arriba a la derecha: la piel, la ropa, los zapatos y el pelo.
  - Cada color tiene cinco tonos: sombra honda, sombra, base, luz y brillo.
  - Las sombras no son gris ni negro: tiran al morado frío (en la piel, al rosita de siempre) y las luces al dorado.
  - Hay un tramado suavecito de 2 × 2 entre tono y tono.
  - Oclusión: la camisa se oscurece bajo los brazos.
  - El pelo lleva su banda de brillo en mechoncitos.
  - Sustituye a la sombra de una sola orilla de antes (`sombrea` guarda lo de antes y en fino se cambia por las
    rampas). En el 3D sin rejilla fina (`fino: false`) queda como estaba.
- **Anatomía y forma** (retoques en fino):
  - hombros redondos que siguen hasta el brazo y cintura más angosta (el brazo se separa del cuerpo);
  - antebrazo que se adelgaza hacia la muñeca;
  - mano más llenita, con su pulgar hacia el cuerpo, nudillos y deditos;
  - clavículas con escote, pliegues de la cintura y la entrepierna del pantalón;
  - pliegues atrás de la rodilla y en el tobillo, y brillo de la rodilla sin pantalón;
  - tenis con punta redonda, su raya de lado, la suela con orilla y el talón.

  Vale para los cuatro lados, porque son las mismas partes.
- **El monito de bulto** (`monito3d.js`, al sentarse, acostarse o bañarse):
  - Se arma en la rejilla fina, con cubitos de medio cuadrito y del dibujo sin rampas (`monitoSVG(ropa, { plano:
    true })`), porque la luz la pone el volumen.
  - Cada renglón de cada parte es un óvalo: brazos y piernas son cilindros y el torso es redondo, ya no cajas.
  - Su sombra también tiene color (fría) y su luz es cálida.
- **Parado sin hacer nada**: los codos se doblan tantito a su ritmo y el peso pasa despacito de un pie al otro
  (`caCodoQuieto`, `caPesoQuieto`, con las propiedades sueltas para no pelear con los gestos).

### Fase 106: el cuerpo del monito construido de nuevo (anatomía, volumen, ropa, pelo y tres vistas)

- **Se dibuja de nuevo, no se retoca** (`components/casita/cuerpo.js`). Antes el cuerpo nacía de una figurita de
  25 × 41 que se agrandaba al doble (escalones de dos, brazos de tubo, manos de mitón). Ahora se arma directo en la
  rejilla fina (50 × 84, cuadritos de 2), renglón por renglón:
  - cuello, trapecios que bajan al hombro, deltoides redondos, pecho, costillas que se angostan a la cintura y la
    cadera que se vuelve a abrir;
  - brazos que caen tantito hacia afuera (se ve la cintura entre el brazo y el cuerpo), con bíceps, codo, antebrazo
    que se adelgaza a la muñeca;
  - manos dibujadas pixel por pixel (`MANOS`): pulgar, nudillos y deditos separados, de frente, de espaldas y de lado;
  - muslo, rodilla con rótula, pantorrilla (más llena afuera arriba y adentro abajo) y tobillo;
  - calzado con empeine, punta redonda, suela, piso y talón (tenis con agujetas, botas con su doblez, flats con moñito).
- **Tres cuerpos que son el mismo**: de frente; de espaldas (omóplatos, columna, la corva, pompas, talón de los tenis,
  bolsas de los jeans, la capucha caída, los tirantes del overol cruzados); y de tres cuartos mirando a la derecha
  (volteado es la izquierda), que antes reusaba el de frente: el pecho adelante, la espalda atrás, el brazo y la pierna
  de cerca (`bd`, `pd`) encima y los de lejos (`bi`, `pi`) detrás del torso y más apagados. Por eso el torso de lado
  va en su propio grupo (`ca-torso-l`) entre los dos brazos, y en `casita.css` cada coyuntura (hombro, codo, cadera,
  rodilla) tiene su lugar de lado; lo que trae en la mano se va con la mano de cerca.
- **El volumen por normales** (`luz`): la normal sale del ancho de cada renglón (cilindros y el torso como óvalo), de
  cómo cambia ese ancho (lo que se ensancha hacia abajo mira hacia arriba: hombro, pantorrilla, punta del zapato) y de
  un relieve (músculos). Luz de arriba a la derecha, cinco tonos por color con más contraste (`rampa`: sombras frías
  o rositas en la piel, luces doradas; lo muy claro con sombras más hondas, lo muy oscuro con luces más claras), la
  luz se suaviza antes de pasarla a tonos y se limpian los pixeles sueltos: manchas limpias, sin ruido.
- **La ropa sigue al cuerpo**: la playera holgada cae recta desde el pecho, los tirantes se pegan; el deportivo se
  ajusta a la pantorrilla y cierra con su puño, el pantalón baja recto desde la rodilla; la falda y el vestido se abren.
  La ropa le hace sombra a lo que tapa (dobladillo sobre la piel, playera sobre el pantalón, pantalón sobre el tenis) y
  los brazos al torso. Los pliegues van como trazos de pixel art (`trazos`: línea de sombra y su orilla clarita): bajo
  el pecho, en las axilas, la cintura, la entrepierna, sobre y tras la rodilla, el tobillo, el codo de las mangas largas
  y las tablas de la falda.
- **Contorno selectivo** (`borde`): más clarito del lado de la luz; donde una parte pasa encima de otra (el brazo sobre
  el pecho, un muslo junto al otro) una línea suave, y en el hombro ninguna (el brazo sale del cuerpo sin costura).
- **El pelo por capas** (`peloFino`): sobre la cabeza es una esfera y lo que cuelga un cilindro; mechones que salen de la
  coronilla (o bajan derechitos en lo largo), cada uno de su tono, con su rayita entre uno y otro, el brillo cortado por
  mechones y las puntas más hondas. El fleco le hace sombra a la frente (`sombraDelPelo`).
- **Sentado en dibujo** (lo que se ve mientras llega el monito de bulto): también con el cuerpo nuevo (`cuerpoSentado`).
- **El monito de bulto** sale del cuerpo nuevo: el brazo se endereza bajo el hombro (no sale como tabla), el codo va
  donde está en el dibujo y el brazo que alcanza la rodilla usa el largo real del antebrazo (`M.ante`).
- Los hombros giran desde su deltoide (31 / 69 px) y la cucharita, lo que carga y la escoba van en la mano nueva.

### Fase 107: el gatito de pixel con vida propia, el monito de bulto igualito al dibujo y transiciones fluidas

- **El gatito nuevo** (`components/casita/gatito.js`, `gatito-datos.js`, `assets/mascotas/gatito.png`): el paquete de
  sprites que subiste (gatito cremita de 32 × 32, ocho direcciones; su LÉEME original va en
  `assets/mascotas/gatito-LEEME-original.md`). Cada pixel mide 2, como el monito fino, y cada cuadro dura lo que dice
  el paquete. Vive solito en el cuarto donde lo pusiste (cada quien lo ve en su pantalla; no se manda nada):
  - pasea rodeando los muebles (la misma ruta de los monitos) y voltea hacia donde va, en ocho direcciones;
  - se sienta, se lava la carita, olfatea cosas, se queda mirándote;
  - sigue a tu monito si anda cerca y se sienta junto a él; a veces le da zarpacitos a los pies;
  - brinca sobre algo invisible (avanza en el aire), le dan sus carreritas locas, va a su platito si hay;
  - le da sueño con el tiempo: se va a lo blandito (alfombra, cojín, cama, canasta…) y se duerme con sus «z»; de
    noche, más;
  - si tu monito pasa corriendo junto a él, se espanta y se va corriendo;
  - si lo tocas: despierta, te mira, maúlla y le salen corazones (o te da un zarpacito de juego); si lo sueltas de
    alto, se asusta y se sacude;
  - con «menos movimiento» se queda en su lugar (se sienta, se lava, duerme).
  Lleva su sombrita de pixel (más ancha dormido, más chiquita en el aire), su reflejo en el piso brillante y la luz del
  cuarto como todo. Se puede pintar de colores (se recolorea el atlas: pelaje y manchas cambian; contorno, nariz y
  patitas rositas se quedan). Su dibujo quieto (sentadito) sirve para el catálogo y el cuarto en 3D.
- **El monito de bulto igualito al dibujo** (`monito3d.js`): cada cubito trae su normal suave (de su óvalo, de cómo se
  angosta la parte y de sus puntas) y se ilumina con la misma luz del dibujo y con las MISMAS rampas de cinco tonos de
  `cuerpo.js` (`rampa`). Antes la piel se quemaba casi a blanco (los brazos sentado se veían como alas pálidas) y las
  caras en escalón salían a rayas. También se limpian los pixeles sueltos. La sombra del amarillo ya no se va al rojo
  (el corrimiento de tono tiene tope).
- **Transiciones fluidas** (`_reproducir3d` en `index.js`): sentarse, acostarse, cambiar de postura y pararse ya no
  son diapositivas de cuadros clave: entre uno y otro se mezclan la pose, el lugar y hacia dónde ve, con suavizado, a
  lo que dé el teléfono. El monito de bulto se pinta en un lienzo (sin convertir cada cuadro en imagen) y los cuadros
  de en medio no se guardan. En «Máximo rendimiento» o con menos movimiento, cuadro por cuadro como antes.

### Fase 108: Lupita, la vecina jardinera (un personajito de pixel nuevo, hecho como el gatito)

- **Sus sprites** (`assets/npc/lupita.png`, 269 cuadros de 64 × 84 en un atlas de 1024 × 1428; cada pixel mide 2, como
  el monito fino y el gatito): sombrero de paja con listón rosa y florecita, trenza castaña, blusa cremita de manga
  globo, vestido de peto verde salvia con su bolsita, botas y su regadera. Ocho direcciones y siete animaciones:
  **quieta** (respira y parpadea), **camina** (8 cuadros, con la trenza y la falda que se mecen), **saluda**,
  **riega** (la regadera se inclina y caen gotitas), **platica** (manos que acompañan, boquita que habla),
  **huele** (se agacha a oler una flor y cierra los ojitos) y **brinca** (de gusto, con los brazos arriba).
- **Cómo se hacen** (`herramientas/sprites-vecina.mjs`, sin dependencias): Lupita está armada en 3D con óvalos y
  tubitos sobre un esqueleto con pose; cada pixel se calcula «mirándola» desde la cámara del juego (un poquito desde
  arriba), con la luz de arriba a la derecha y paletas de cinco tonos hechas a mano. Luego: sin pixeles sueltos,
  texturas (tejido de la paja, mechones, tablitas de la falda), líneas interiores donde una parte pasa delante de otra,
  contorno oscuro como el del gatito y la carita dibujada encima (ojitos con brillo, parpadeo, ojos felices, chapitas,
  boquita). La cara lleva luz suave para que no parezca barba. Se vuelven a hacer con
  `node herramientas/sprites-vecina.mjs` (escribe el atlas y `components/casita/vecina-datos.js`); con
  `--hoja ruta.png` sale una hoja de muestra y con `--tira ruta.png camina_S,riega_E` todos los cuadros de esas
  animaciones.
- **En el juego** (`components/casita/vecina.js`): se pone desde Acomodar → **Amiguitos**. Vive sola en su cuarto
  (cada quien la ve en su pantalla; no se manda nada):
  - pasea rodeando los muebles y voltea hacia donde va, en ocho direcciones;
  - si hay plantas en el cuarto (flor, maceta, monstera, cactus, girasol…), va a regarlas (le salen brillitos a la
    planta) o a olerlas (corazoncitos);
  - cuando tu monito se le acerca lo saluda con la mano y le dice algo; si están los dos monitos juntitos cerca de
    ella, brinca de gusto y salen corazones;
  - de vez en cuando se queda platicando sola, con su globito;
  - si la tocas: platica contigo (con su globito, siempre como texto) o, si la vuelves a tocar luego luego, brinca;
  - de noche hace menos cosas; con «menos movimiento» se queda en su lugar.
  Un globito a la vez (lo nuevo reemplaza a lo de antes). Lleva su sombra, su reflejo en el piso brillante y la luz del
  cuarto; su vestido se puede pintar de seis colores (se recolorea el atlas). Su dibujo quieto sirve para el catálogo
  y el cuarto en 3D.

### Fase 109: respaldo de los monitos originales, y el muñeco y la muñeca (otro estilo para tu monito)

- **Respaldo** (`respaldo/monitos-originales/`): copia tal cual de `monito.js`, `cuerpo.js` y `monito3d.js` (los del
  commit `b38ab75`), una imagen de cómo se ven (`originales.png`: ella, él y el neutral, de frente, de lado y de
  espaldas) y su LÉEME con cómo regresar a ellos. El juego no usa esa carpeta: el monito de siempre sigue en
  `components/casita/` como estilo «Clásico» y es el que sale si no eliges otro.
- *(Estos estilos y Florecita se quitaron en la Fase 129; lo que sigue queda como historia.)*
- **El muñeco y la muñeca** (`assets/munecos/muneca.png` y `muneco.png`, 416 cuadros de 64 × 100 cada uno; cada pixel
  mide lo mismo que uno del monito): tus monitos de siempre hechos como Lupita pero con más detalle. Ella con su cola
  alta que se mece, sus dos moñitos rosas, el fleco de lado, pestañitas, el corazoncito en la blusa de tirantes, su
  pantalón y sus tenis con suela y agujetas, y su pulserita; él con sus picos (cada uno un cono con su línea), el
  fleco en picos que no le tapa los ojos, el pants con rayas blancas y su muñequera. Cabeza grande y cachetona de
  muñequito, ojos con iris de tu color, pupila y dos brillitos, cejas del color de tu pelo, chapitas, la sombra que el
  fleco hace en la frente, contorno del color de cada parte y líneas donde una parte pasa enfrente de otra.
- **Sus animaciones** (8 direcciones las de moverse): quieto (respira y parpadea), camina, corre (con cuadros en el
  aire y la cola volando), saluda, platica, recoge, come, limpia, y todos los gestos: baila, brinca, besito, beso
  volado, corazón (con las manos sobre la cabeza), aplaude, ríe, guiña (con señal de paz), sorpresa, piensa, se
  estira (y bosteza), tristecito, enojadito (brazos cruzados y pisotones), abrazo, chócalas, de la manita y selfie.
- **Cómo usarlo**: Vestidor → **Estilo** → Clásico, Muñeca o Muñeco. Con muñeco sólo se escogen colores (piel, pelo,
  ojitos, lo de arriba, lo de abajo, zapatitos): el atlas se pinta con TUS colores, tono por tono con las mismas rampas
  del clásico (`munecos-paleta.js`). Tu peinado y tu ropa del clásico se quedan guardados. Tu amorcito lo ve igual
  (el estilo va con tu ropa) y en el cuarto en 3D se ve según hacia dónde lo mira la cámara.
- **Cómo funciona** (`components/casita/munecos.js`): no cambia nada de lo que hace tu monito; un controlador mira lo
  que está haciendo (camina, corre, sus gestos, recoge, come, limpia, si tiene un globito) y hacia dónde va, y escoge
  la animación y la dirección cuadro por cuadro. Sentado, acostado, en la tina o en el columpio sigue siendo el monito
  de bulto con la misma ropa y peinado, pero con la **cabeza del muñeco** (de frente, de tres cuartos y de espaldas,
  con carita dormida, feliz o comiendo). Lleva su sombrita en el piso, su reflejo y la luz del cuarto.
- **Hecho por** `node herramientas/sprites-munecos.mjs` (escribe los dos atlas y `munecos-datos.js`; `--hoja ruta.png`
  y `--tira ruta.png muneca:camina_S,muneco:corre_E` para revisarlos). El motor de pixel de bulto ahora es uno solo,
  `herramientas/pixel3d.mjs`, también para Lupita (sus sprites salen idénticos).

### Fase 110: Florecita (el personaje de la hoja que subiste) como estilo de tu monito

*(Se quitó en la Fase 129; queda como historia.)*

- **Su hoja** (`assets/munecos/fuente/florecita-hoja.png`, la que subiste: 1536 × 1024, 175 cuadros): la niña de pelo
  largo con su florecita, su uniforme y sus botas. `node herramientas/sprites-florecita.mjs` la separa en cuadros (lo
  que no es transparente, en renglones y columnas como en la hoja), escala cada animación a su **tamaño normal** (de pie
  mide lo mismo que el muñeco y cada pixel mide lo mismo que uno del monito: en la hoja cada renglón venía más chico
  que el de arriba), la deja en pixel art (pixeles llenos o vacíos y una paleta de 48 colores), la acomoda con los pies
  en su lugar y centrada por la cabeza, y escribe `assets/munecos/florecita.png` y `components/casita/florecita-datos.js`.
- **Sus animaciones**: quieta de frente, de espaldas y de lado; camina en ocho direcciones (las de atrás en diagonal en
  espejo); corre de lado; saluda, platica, piensa (la mano en la barbilla), brinca y baila (con los brazos abiertos),
  se agacha a recoger, se sienta en el piso y se duerme. Los gestos que su hoja no trae usan el más parecido (besito y
  guiño → saluda; corazón, aplaudir y reír → baila; sorpresa → brinca; tristecito → se sienta en el piso; estirarse →
  se sienta; enojadito → piensa…).
- **Cómo usarla**: Vestidor → Estilo → **Florecita**. Viene con sus colores (no se pintan), así que con ella sólo salen
  Estilo y Estatura. Sentada o acostada en un mueble es el monito de bulto con su ropa (pelo largo, suéter, falda y
  botas, con sus colores) y su cabeza. Tu amorcito la ve igual y en el 3D se ve según la cámara.
- `munecos.js` ahora tiene los datos de cada estilo aparte (atlas, cuadros, animaciones, colores y cabeza), así que
  agregar otro personaje de una hoja es agregar sus datos.

### Fase 111: caritas en estilo dulce y llenar o bajar todas las barritas

- **Las caritas de los monitos** (`monito.js`, `ojoFino`): el estilo de la carita que mandaste. Sin brillos blancos:
  el párpado oscuro que se alarga tantito hacia afuera, el ojo muy hondo arriba que se va aclarando hacia abajo (de tu
  color de ojitos), las esquinas de abajo redonditas y un solo brillito suave del lado de la luz; la boquita chiquita
  y suave. Funciona con todos los tipos de ojitos (redonditos, grandotes más altos, pestañitas con su colita, y
  puntitos como antes), de frente y de lado, y también en el monito de bulto (sentado, acostado). Las caritas de
  antes están en `respaldo/monitos-originales/`.
- **Llenar o bajar todas** (`necesidades.js`): el botoncito con flechas al final de la tira de barritas abre
  «Llenar todas» (todas al 100, con sus estrellitas) y «Bajar todas» (todas a 0: tu monito muestra sueño, hambre,
  sed…). Se guarda como siempre.

### Fase 112: Florecita con su hoja nueva (cada renglón, su animación)

*(Se quitó en la Fase 129; queda como historia.)*

- **La hoja** (`assets/munecos/fuente/florecita-caminar.png`, la que subiste: 4 renglones de 7 pasos y su sentadita al
  final): de frente, de lado hacia la derecha, de espaldas y de lado hacia la izquierda. Venía con fondo oscuro (sin
  transparencia): se quita rellenando desde las orillas con el color que más se repite en ellas y poca tolerancia
  (su contorno es más oscuro, ahí se detiene). La hoja de la Fase 110 se queda guardada en `fuente/`.
- **Cada renglón es su propia animación** (caminar en 4 direcciones; en diagonal usa la de lado). Para que el paso sea
  fluido: todos los cuadros de un renglón con la misma escala (de pie mide lo mismo que el muñeco), los pies siempre
  en el piso, centrados por la cabeza (no tiembla de lado), a su ritmo (105 ms por paso; corriendo, 72 ms) y en
  paleta de pixel art.
- **Lo que sale de esos cuadros**: quieta en 4 direcciones (respira: hombros y cabeza bajan un pixel y regresan),
  sentadita en 4 direcciones (la de los tristecitos), brinco (de frente y de lado), saludito y bailecito con saltitos.
  Los gestos que no tiene usan el más parecido. En los muebles, el monito de bulto con su ropa nueva (pelo ondulado,
  chamarrita, falda, tenis rositas y pasador) y su cabeza.
- Se rehace con `node herramientas/sprites-florecita.mjs` (con `--cajas` lista los cuadros que encontró).

### Fase 113: las animaciones de los monitos de siempre, rehechas en pixel

Sólo los personajes principales (los monitos clásicos); muñecos, Florecita, Lupita y el gatito quedan igual, y el
editor no se tocó. La auditoría completa, la lista de animaciones y los resultados están en
`components/casita/ANIMACION-MONITOS.md`.

- **Antes**: un dibujo SVG cuyas partes se giraban con CSS (119 reglas en 45 estados): se emborronaba el pixel, los
  pies se resbalaban (el paso duraba lo mismo fuera rápido o lento), sólo tres vistas (la izquierda en espejo), giros de
  golpe y movimientos de ida y vuelta sin peso.
- **Ahora** (`animador.js`): cada cuadro se dibuja en pixel desde el esqueleto del monito de bulto, con poses hechas a
  mano; ocho direcciones de verdad y al voltear pasa por las de en medio; cada acción con entrada, ciclo y salida, y
  transiciones (arrancar, frenar); caminar y correr de ocho cuadros con su ritmo sacado de la velocidad real (los pies no
  se resbalan) y dos cuadros en el aire al correr; reposo que respira, parpadea a ratos, pasa el peso y voltea a ver; en
  total 35 animaciones: gestos, recoger, comer, platicar, necesidades y las de juntos (abrazo, besito, chócalas, manita, selfie,
  cosquillas, empujar el columpio), en las que se voltean a ver de tres cuartos y usan la mano del lado del otro.
- Va también en el reflejo del piso y en el cuarto en 3D. Barrer, cocinar, tocar, bañarse, que lo carguen y el
  trampolín siguen con el dibujo de antes; en «Máximo rendimiento», también.
- El modelo de bulto se arma por pedacitos (ya no congela la pantalla al cambiarse de ropa).

### Fase 114: sentarse y acomodarse en el sillón, de verdad

El análisis y todo el detalle están en `components/casita/ANIMACION-MONITOS.md` (sección 6).

- **Por qué parecía puesto encima del sofá**: en un sofá hondo subía los pies al cojín con las rodillas hasta el pecho,
  la cadera quedaba sobre la superficie y la secuencia movía todo el cuerpo a la vez. Y el asiento del sofá de la sala
  queda más alto que la cadera del monito parado: tiene que subirse.
- **La postura nueva**: la cadera hundida en el cojín, el muslo sobre él, la corva en la orilla y la canilla colgando
  (o el pie en el piso si alcanza), la espalda recargada en el respaldo y las manos apoyadas junto a la cadera.
- **Sentarse** (`sentarse.js`): cada parte del cuerpo con su propia pista y su ritmo. Prepararse (voltea a ver el
  asiento, se inclina, dobla las rodillas sin resbalar los pies, manos atrás), impulsarse y subir en arco (o bajar con
  los pies fijos en un asiento bajo), el sentón (se hunde, rebota, las piernas se columpian, los ojitos se aprietan),
  acomodarse (se recorre en dos jalones, se recarga, cada mano y cada pierna a su tiempo) y la postura final.
- **Pararse** no es sentarse al revés: se recorre a la orilla, se apoya y baja, amortigua y se endereza (también con el
  botón de pararse).
- **Sentado sigue vivo**: respira con el pecho y los hombros, voltea, mueve las manos, columpia los pies, se ladea,
  parpadea y le sonríe a su amorcito, cada cosa a su ritmo y al azar.
- **Contacto y ropa**: sombras de contacto que siguen la pose (cadera, piernas, manos, la espalda en el respaldo),
  pliegues en rodillas, codos, regazo y cintura según lo doblado, oclusión ambiental en axilas y entre las piernas, y
  la sombra del fleco en la frente.
- De paso: en el animador de pixel (Fase 113) el tronco se inclinaba al revés en varios gestos; ya no.

### Fase 115: el sillón esmeralda y caminar y correr reconstruidos

El análisis y todo el detalle están en `components/casita/ANIMACION-MONITOS.md` (sección 7).

- **El sillón esmeralda**: como es un objeto de código, su foto se medía plana y el monito quedaba parado o flotando
  encima. Ahora se mide como asiento (con la altura de cojín que dicen sus lugares) y se sienta con la animación nueva
  (prepararse, subir, sentón, acomodarse, vida sentado y pararse), en 2D y en 3D; el cojín se apachurra justo cuando
  toca.
- **Por qué renqueaba**: cada cuadro se pegaba al piso por su pixel más bajo, y de lado el pie de adelante y el de atrás
  quedan a distinta hondura: el cuerpo subía y bajaba disparejo, un paso sí y otro no. Ahora el piso es el que dice el
  paso.
- **Caminar y correr, desde los pies** (`andar.js`): el pie de apoyo fijo (talón, plano, empuja con la bola del pie),
  el que va en el aire en arco, la cadera a la altura que dejan las piernas, tobillo, pelvis, torso que gira al revés,
  brazos con retraso, la cabeza estable y el pelo que llega tarde. Correr es otra mecánica: momentos en el aire,
  amortigua al caer, la rodilla sube, los codos bombean, más inclinado; entre los dos, un trote.
- **Pies que no se resbalan**: el paso avanza con lo que de veras avanzó en la pantalla, las piernas pisan hacia donde
  va y de frente la zancada es más larga. Medido en el juego: el pie plano se mueve ±2–5 px (antes 15–40 px).
- **Transiciones**: arrancar, caminar ↔ correr (por el trote), frenar con inercia (y corriendo, primero se frena),
  voltear sin perder el paso; sombrita en cada pie que pisa y la del cuerpo se achica en el aire.

### Fase 116: el rostro nuevo, sus expresiones, y los objetos de código que se deformaban

El detalle está en `components/casita/ANIMACION-MONITOS.md` (sección 8).

- **Objetos de código deformados**: al volver al cuarto, al girarlos o en el 3D, el marco del objeto se ponía visible
  antes de que su página escondiera sus botones, y se veía su HTML (la interfaz completa, más grande que el objeto).
  Ahora el marco sólo se ve cuando su ayudante ya lo preparó; mientras, se ve su foto.
- **La carita, pixel por pixel** (`carita.js`): ojos con párpado, iris en cuatro tonos, pupila y dos brillos del mismo
  lado; cejas que se ven (el fleco se abre sobre cada ojo); nariz, chapitas suaves, sonrojo y lágrimas; de frente y de
  tres cuartos con la misma estructura (izquierda y derecha iguales).
- **Diez expresiones**: normal, feliz, sonriente, enamorado, sorprendido, triste, enojado, avergonzado, dormido y
  llorando, cada una con sus propios ojos, cejas y boca (antes casi todas eran cuadrotes encimados o sólo cambiaban la
  boca). También guiño, besito, bostezo, hablar y comer.
- **La cara se mueve**: parpadeo de verdad (a la mitad, cerrado, a la mitad) y, al cambiar de emoción, los ojos pasan
  por la mitad; los gestos usan las caritas nuevas (reír, llorar, avergonzarse después de un beso).
- **El pelo**: mechones con punta en el fleco, orilla erizada en los peinados parados y más diferencia de tono entre
  mechones (el pelo oscuro ya no es una sola mancha).

### Fase 117: cada pared con su estilo (la casita más decorable, parte 1)

El plan completo (cuatro fases) está en la sesión: estilo por pared, colgar en cualquier pared girando el cuarto en 3D,
decorar por fuera, y más cosas para colgar, techo y detalles. Esta es la primera parte.

- **Cada pared con lo suyo**: atrás, izquierda, derecha y enfrente pueden tener su propio color, tapiz y lambrín; por
  fuera, su color y su acabado (ladrillo, tablas, piedra, estuco o liso). Si una pared no tiene lo suyo, usa lo del
  cuarto: las casas de antes se ven igual.
- **Tapices nuevos**: flores, rombos, panal, nubes, cuadrícula, madera, piedrita y ondas (pixel art con relieve, como
  los de antes). **Lambrín**: tableros, tablitas, azulejo o sin lambrín. **Moldura del techo**: fina, ancha o sin
  moldura.
- **Dónde se ve**: en la casita de siempre (la pared de atrás, las de los lados en perspectiva y la de enfrente al
  jugar) y en el cuarto en 3D (cada pared al girarlo; por fuera, la cara de afuera de las paredes de tu lado).
- **El panel «Paredes y piso»**: escoges Todas, Atrás, Izquierda, Derecha, Enfrente o Por fuera. En el cuarto en 3D hay
  un botón nuevo que lo abre con la pared que tienes enfrente ya elegida. Deshacer y tu amorcito ven lo mismo (se
  guarda en claves cortitas que el servidor ya acepta).

### Fase 118: colgar en cualquier pared (la casita más decorable, parte 2)

- **Girar y decorar**: en el cuarto en 3D giras a la pared que quieras y con el botón nuevo de **colgar** (el cuadrito
  con su clavito) eliges qué colgar: cuadros, espejos, relojes, ventanas, repisas, tus cosas de código… Se cuelga en la
  pared que tienes enfrente, al centro y a su altura.
- **Acomodar en la pared**: en «Acomodar» del 3D, lo colgado se elige y se **arrastra sobre su pared** (a lo largo y
  hacia arriba o abajo), con su marquito que late. **«A esta pared»** pasa lo que elegiste a la pared que estás viendo.
- **Dónde se ve**: cada pared muestra lo suyo al girar el cuarto. En la casita de siempre, lo de las paredes de los
  lados se pinta en ellas en perspectiva; lo de la pared de enfrente sólo en el 3D (en la casita ese lado está abierto).
- **Ventanas en cualquier pared**: de día su rayo de sol entra desde su pared y cae ladeado en el piso.
- **La puerta de atrás se recorre**: al acomodar, tocas la puerta y puedes moverla más a la izquierda o más a la derecha
  (para que quepa lo que cuelgues). Las de los lados se quedan donde están.
- Todo se guarda en el estado de cada cosa (su pared y su lugar) y en el cuarto (el lugar de la puerta): lo ve tu
  amorcito y se puede deshacer.

### Fase 119: por fuera (la casita más decorable, parte 3)

- **Ver por fuera**: en el cuarto en 3D hay un botón nuevo con una casita. Al prenderlo, las paredes de tu lado se
  quedan enteras (sin el corte de la casita de muñecas), la cámara se aleja un poquito y mira la fachada que tienes
  enfrente. Con las flechas le das la vuelta para ver los cuatro lados por fuera. Al apagarlo vuelves a ver por dentro,
  como estabas.
- **Decorar por fuera**: viendo por fuera, el botón de **colgar** cuelga en la cara de afuera de esa pared (la lista
  empieza con lo de la fachada). En «Acomodar» lo de afuera se arrastra sobre su pared, y **«A esta pared»** lo pasa a
  la fachada que tienes enfrente (o de regreso adentro, si estás viendo por dentro). Viendo por fuera, tocar la pared
  ya no elige lo que hay detrás, adentro.
- **Cosas de fachada** (en el cajón, en «Fachada»), en pixel art: farolito de pared (titila y alumbra de noche),
  jardinera de ventana (de varios colores), corona de la puerta, letrero «Bienvenidos», enredadera, buzón de pared (de
  varios colores) y foquitos de fachada (titilan y alumbran de noche). También se pueden colgar adentro y en el patio.
- **Letras en pixel**: los letreros nuevos se dibujan con una letrita de 3×5 cuadritos, así se leen igual en la casita,
  en el 3D y en la miniatura (siempre se dibujan, nunca se meten como texto ni como HTML).
- **La fachada del patio**: en «Pared y piso», estando en el jardín, ahora también escoges el color y el acabado de la
  fachada de la casa (ladrillo, tablas, piedra, estuco o liso). Lo ve tu amorcito.
- Lo de afuera no se ve en la casita de adentro (ni su luz); se guarda en el estado de cada cosa (`fu`) y se puede deshacer.

### Fase 120: más para colgar, el techo y ayudas para acomodar (la casita más decorable, parte 4)

- **Letrero con tu texto** (en «Decoración»): al tocarlo se abre una hojita para escribirle hasta 24 letras. Se ve al
  momento en su dibujito y se guarda con «Listo». Sale en hasta tres renglones con las letritas de pixel, en la casita,
  en el 3D y con tu amorcito. Lo escrito siempre se dibuja con cuadritos: nunca entra como texto ni como HTML. Se queda
  sin acentos y en mayúsculas, y lo que no hay en las letritas queda como espacio. Viene de varios colores.
- **Más para colgar** (en «Decoración»):
  - cortinas sueltas para enmarcar una ventana (se abren y se cierran al tocarlas, de varios colores);
  - un espejo ovalado con su reflejo que pasa (de varios colores);
  - una maceta de macramé;
  - una cortina de foquitos que titila y alumbra de noche;
  - cuatro vinilos planitos y sin sombra: corazones, mariposas, rama con pajaritos, y luna con estrellas.
  - Los foquitos de siempre ahora también alumbran de noche.
- **Del techo** (en «Techo»): móvil de estrellas, nubecitas colgantes, corazones colgantes y banderines del techo. Se
  mecen con una campanita al tocarlos y se ven en la casita y en el 3D.
- **Ayudas para acomodar en la pared** (en «Acomodar» del 3D, al elegir algo colgado):
  - **Centrar** lo pone a la mitad de su pared.
  - **Alinear** lo deja a la misma altura que lo más cercano colgado en esa pared.
  - **Otro igual** cuelga una copia junto.
  - En los letreros, **Escribir**.
- Al terminar de escribir, la casita regresa a su lugar (el navegador la recorría para enseñar el campo y el 3D se
  quedaba subido).
- **Lo que no se hizo de lo planeado**: las repisas de pared donde se ponen cositas encima, los marcos con tus propias
  fotos, los esquineros y que las puertas de los lados cambien de pared.

### Fase 121: todas las cosas con mucho más acabado (material, volumen y sombras), sin dejar de ser pixel art

- **Un acabado por material para TODAS las cosas** (las 292 del catálogo, de frente y giradas, las dibujadas con
  vectores y las que ya venían en pixel): `components/casita/acabado.js`. Cada cuadrito sabe de qué está hecho, por su
  paleta (en lo de pixel) o por su color y por lo que es la cosa (un sofá es de tela, un lavabo de cerámica, una tele
  tiene pantalla). En la rejilla fina (2 del mundo por pixel, como los monitos) se le pone:
  - **Madera:** veta que ondula y se corta, vetas claras, uniones entre tablas con su filito de luz y algún nudo.
  - **Madera pintada** (un ropero lila, un buró blanco): la veta se adivina bajo la pintura.
  - **Tela:** acolchado (orillas redondeadas en sombra, centro con luz, lo de abajo más apagado) y costuras. Lo que
    cuelga (cortinas, cobijas, la tienda) hace pliegues.
  - **Cuero:** su brillo, sus costuras y un desgaste sutil.
  - **Metal y latón:** reflejo fuerte, otro suave, el lado contrario en sombra y el filo de arriba brillante.
  - **Vidrio:** brillos en diagonal, su filo de luz y su orilla en sombra.
  - **Cerámica:** un brillito redondo y lo de abajo un poquito más apagado (superficie lisa).
  - **Plantas:** la luz arriba de cada hoja, sombritas entre hojas y algún brillo.
  - **Pantallas:** su reflejo en diagonal.
  - **Piedra:** su granito.
  - **Para todo:** su volumen (filo de luz arriba y a la izquierda, porque la luz de la casita viene de ahí; orilla de
    abajo y de la derecha en sombra) y la oclusión ambiental. La oclusión es la sombrita debajo de lo que sobresale
    (la tapa de una mesa, el cojín sobre la base), en las esquinas de adentro y, en lo girado, detrás de lo que está
    más cerca (el asiento detrás del brazo, el fondo de un librero).
  - Todo va en escalones de pocos tonos: sin degradados, sin desenfoque y sin tramado de ajedrez (el que había en lo
    grande se cambió por un escalón parejo, porque se veía como ruido).
- **Lo vivo también en pixel:** las hojas que se mecen, la copa de los árboles, lo que flota, lo que titila, los
  pececitos, el rehilete y la rueda del hámster se seguían viendo lisos encima de su cosa. Ahora cada una de esas
  partes se hace pixel por separado, en la rejilla fina, con su acabado y su contorno, y se pone dentro de su misma
  parte del dibujo: se sigue moviendo igual. Lo que cambia de color con su estado (focos, pantallas, cielos) se quedó
  como estaba.
- **Sombra pixel de lo colgado:** las cosas colgadas traen su sombra pixel en la pared (abajo a la derecha), en la
  casita y en el 3D, en lugar de la sombra borrosa de antes. Lo que va en el piso conserva su sombra de contacto y su
  sombra en el piso.
- **Retoques a mano:**
  - Las puertas de los cuartos: veta bajo la pintura, bisagras con brillo, perilla con su placa y su cerradura, el
    travesaño de abajo gastadito y la moldura del marco con su ranura.
  - El letrero «Nuestro hogar» y la pizarrita «Te amo» ahora se leen: antes sus letras se desbarataban al hacerse
    pixel, y ahora son letritas de pixel.
  - Las letritas de pixel tienen la M, la N y la W más anchas, y los renglones del letrero con tu texto se miden de
    verdad.
  - Los peluches (osito, peluche) ya no salen con veta de madera: son de tela.
  - Un juguete verde (como el dinosaurio) ya no lleva hojas: sólo lo que es planta.
- Las vistas guardadas en el teléfono se rehacen una sola vez con el acabado nuevo (`VER_VISTAS` = 121); hacerlas
  tarda como un 20 % más que antes y luego salen al instante.
- **Lo que no se hizo:** la luz de cada cuarto en su dirección (todas las cosas usan la misma luz de arriba a la
  izquierda, como el resto de la casita) y las sombras proyectadas largas en el piso (lo de piso conserva su sombra
  de contacto y la de su base).

### Fase 122: una casita para dos, más íntima, madura y trabajada (sin empezar de cero)

- **Sin casas de campaña:** el fuerte de cobijas y el tipi ya no existen (ni en el catálogo, ni su acción, ni su
  asiento). Si una casa guardada todavía tenía alguno, al abrirla se quita solo, una vez.
- **Menos infantil, más para pareja:**
  - El sofá capitonado tiene sus botones en tresbolillo (tres arriba y dos abajo), unidos por pliegues en diamante;
    antes eran tres botones que parecían una carita.
  - La lámpara de nube ya no tiene carita: brilla por dentro.
  - La maquinita de arcade ya no parece cara: monedas en sus plataformas y una puerta de monedas de verdad.
  - Las pelusas de polvo ya no tienen ojos: son pelusitas.
  - La alfombra de piso ya no tiene corazones: pelo corto con un rombito tono sobre tono.
  - La tele tiene tres canales nuevos en pixel: un atardecer en el mar con una pareja sentada en el muelle, una noche
    de estrellas sobre la ciudad y una chimenea encendida (las estrellas titilan, las flamas y el corazón respiran).
- **Paredes:** todos los tapices son los mismos dibujos, pero tono sobre tono, en relieve, como papel gofrado (sin el
  contraste de caricatura). Van en un papel del doble de grande, con manchitas muy suaves (como yeso o papel hecho a
  mano) y sus fibras, así no se ven planos ni repetidos. Los ladrillos y la piedra tienen más variación y su junta
  irregular.
- **Pisos:** la madera tiene veta que corre a lo largo de cada tabla, el filo de abajo redondeado y su barniz que
  brilla a ratos. El mosaico tiene vidriado con brillo y su junta con hondura.
- **Lambrín:** tableros en relieve (el marco hundido y el centro con su bisel) y la veta de la madera bajo la pintura.
- **Techo:** yeso cálido con vigas de madera clara, con su luz y su sombra (antes eran muchas tablitas que se veían
  como una reja).
- **Penumbra:** los rincones de los lados, el techo y lo de enfrente del piso quedan un poco en sombra, en escalones
  de pixel. La luz se junta en medio del cuarto y se siente íntimo.
- **Ambiente:** la luz de cada cuarto es más cálida: ámbar de tarde en la sala, rosa malva en la recámara, perla en
  el baño y cálida en el estudio.
- **El tejido de la tela:** una sarga finita que se ve al acercarse, sólo adentro de las partes grandes.
- Todo sigue igual en cómo se juega: mecánicas, interacciones y animaciones son las mismas.

### Fase 123: interfaz, movimiento, cámara y físicas (sobre lo que ya existía)

- **Interfaz (`styles/casita.css`, capa «Fase 123»):** una sola familia de medidas, colores, sombras y curvas de
  animación (`--ui-*`) para la barra de arriba, los menús, las hojas, el cajón de acomodar, la ficha de cada cosa, los
  mensajes, el clima, los ajustes, la carga y el 3D. Botones de 44 px o más, estados de presionado, enfoque de teclado
  visible y respeto a «menos movimiento». En 3D de noche los controles son de vidrio oscuro (antes no se leían).
- **El nombre del cuarto** se mide y achica su letra sólo lo necesario para caber entero (antes «Recá…»).
- **Caminar (`paso.js`):** cada tramo es una sola transición con arranque, crucero y frenado de verdad (`linear()`), los
  tramos se encadenan sin pararse y las esquinas de la ruta se redondean.
- **Cámara:** resorte con amortiguamiento crítico en 2D y en 3D (sin rebotes ni jalones).
- **Físicas (`fisica.js`):** lo que se patea o se empuja se desliza con fricción según su material y choca con muebles y
  paredes sin quedarse adentro; lo que cuelga es un péndulo amortiguado (periodo según su largo); un golpe en la pared
  ladea los cuadros y tiemblan más los que están cerca.
- **Rendimiento:** las animaciones de los cuartos que no se ven se pausan.

### Fase 124: los muebles, detallados por los cuatro lados (y muchas cositas redibujadas)

- **Los cuatro lados:** los 86 muebles que se giran se revisaron de frente, de espaldas y por los dos costados. Cada uno
  tiene su espalda y sus costados de verdad: la tele con sus rejillas y su cable, el refri con su serpentín, el ropero
  con su bastidor de tablas, el arcade con su calcomanía al costado y su tapa de servicio atrás, el sofá capitonado por
  detrás, la hamaca, la bici, la cama… (`volumen.js`, `catalogo/pieles.js`, `catalogo/lados.js`).
- **Nada deforme:** la alberca, el trampolín, la fogata y la fuente ahora son redondos de verdad al girarlos
  (`catalogo/patio124.js`); la sombrilla, la parrilla y el farol, que son iguales por todos lados, usan el mismo dibujo
  a mano en cada ángulo. El globo y el rehilete no se giran por dentro: siempre se ven de frente.
- **Redibujados a mano, cuadrito por cuadrito:** floreros, velas, taza, libros, portarretrato, frasco, tetera,
  despertador, pecera, plantas, regaderas, escoba, cojín, cuadros, calendario, reloj, tapetes, póster, hamaca
  (`catalogo/cositas124.js`) y lo que se mueve: el árbol con su columpio, chimenea con fuego en pixel, lavadora con su
  ropa, caballete con sus cuatro etapas de pintura, neón, guirnaldas, perrito, conejito, tortuga, hielera…
  (`catalogo/vivos124.js`). Mismos colores, mismos tamaños y mismas acciones de antes.
- **Clase `vx`:** en un dibujo a mano, la parte viva que la lleva (hojas, columpio, flama) recibe el mismo contorno fino y
  acabado de material que lo quieto.
- **La alberca:** el monito se mete al agua (antes quedaba sentado encima); el patito flota.
- **Rendimiento:** cada dibujo a mano sale en un trazo por color en vez de cientos de cuadritos; la casita completa bajó
  de unas 16 000 piezas en pantalla a unas 10 000. Los cuadros por segundo quedaron igual o apenas mejor.
- **Probado** en Chromium a 390×844 y 1280×800: todos los cuartos, el 3D girado a los cuatro lados (sala, cocina y
  recámara) y sentarse, dormir, bañarse y columpiarse en diez muebles, sin errores. No se probó en teléfonos de verdad.

### Fase 125: malla con esqueleto, texturas PBR y sombreadores nuevos

- **Monito con malla y esqueleto** (`malla.js`): el cuerpo ya no son cubitos, es una malla de vértices con 12 huesos
  (cadera, torso, brazos, antebrazos, muslos, canillas y pies) y hasta 3 pesos por vértice, así codos, rodillas y
  falda se doblan sin huecos. Su ropa es la de siempre (el mismo dibujo, puesto encima con UV) y se rasteriza en la misma
  cuadrícula pixel. Se usa parado, caminando, sentado, acostado y en la tina, en la casita y en el 3D. Lo que va con
  herramienta larga (barrer, trapear) y los muñecos siguen con su dibujo de antes.
- **Texturas PBR** (`pbr.js`): de cada mueble, piso, pared y monito salen sus mapas de normal, rugosidad, metal, emisión y
  hondura, a partir de su propio dibujo, su volumen y su material (Fase 121). El color (albedo) es su dibujo, sin tocarlo.
  No se descarga nada: las vistas giradas se vuelven a hacer una vez (IndexedDB, `VER_VISTAS` 125).
- **El cuarto en 3D, con motor WebGL 2** (`motor3d.js`): luz GGX por pixel, sol o luna que entra por la ventana con la
  sombra de su cruz, hasta 10 lámparas (6 con sombra), oclusión en los rincones, rayos en el aire, reflejos en pisos
  pulidos, resplandor de focos y pantallas, y corrección de color por hora (`_hora` en `vista3d.js`: ahí se ajusta todo).
- **La casita de siempre, también alumbrada** (`luz2d.js`): cada mueble lleva encima un lienzo `.ca-pbr` con su dibujo ya
  alumbrado según la ventana y las lámparas cercanas. Se calcula una vez (unos 12 ms por cuarto en la compu de pruebas) y
  sólo se repite si cambia la hora, una lámpara o su lugar. El monito se alumbra donde va caminando.
- **El color del cuarto** (`graficos.js`): la ventana baña la pared y el piso, los rincones se van a una sombra de color
  y las lámparas tienen su resplandor, en escalones de pixel.
- **Por perfil:** Máximo rendimiento va sin nada de esto; Rendimiento, el 3D sin sombras de lámparas y los muebles sin
  luz; de Equilibrado para arriba, todo. Si el teléfono va lento en el 3D, baja solo hasta dos escalones (`_cuidar`). Sin
  WebGL 2, o si se pierde, el 3D se pinta como antes.
- **Corregido:** el gatito en 3D a veces traía detrás una silueta oscura más ancha que él; y los muñecos ya no desaparecen
  un momento al ponértelos: mientras se tiñe su hoja con tus colores se ve su dibujo quieto (`_mientras` en `munecos.js`).

### Fase 126: la casita como un pequeño mundo vivo

**Luz de cine**

- **La hora de verdad** (`sol.js`): el sol cambia de fuerza, de color, de altura y de lado durante todo el día (amanecer
  rosa, mediodía claro, hora dorada, noche con luna), y las nubes, la lluvia y la tormenta lo tapan. Ahí se ajusta todo.
- **El horno de luz de la vista normal** (`horno.js`): a cada pedacito de pared, piso y techo se le calcula la luz que le
  llega: el parche de la ventana con la sombra de su cruz, cada lámpara con sombras suaves, el rebote de color, los
  rincones en su sombrita y el reflejo del piso pulido. Se calcula una vez y se guarda; mientras juegas no se repite.
- **Rayos y polvo** (`graficos.js`): el haz de la ventana y el polvito que sólo se ve donde le pega la luz.
- **Luces vivas** (`vivas.js`): las velas y la chimenea tiemblan, la tele cambia, los focos se prenden poco a poco.
- **El 3D** (`motor3d.js`): rebote de luz, penumbra (la sombra se abre con la distancia), polvo en el rayo, reflejos en
  vidrio, loza y metal, y resplandor en dos tamaños.
- **Espejos** (`espejos.js`): reflejan a quien se para enfrente, de espaldas y volteado, en las dos vistas y también con
  Muñeca, Muñeco y Florecita. De noche, las ventanas también reflejan clarito.

**Materiales escaneados** (`materiales.js`, `pbr.js`): dieciséis materiales fotografiados (madera, roble, lino,
terciopelo, rizo, cuero, mezclilla, yeso, piedra, metal, pasto, corteza, tejido, mármol, espiga y papel) en muebles, pisos,
paredes, ropa y zapatos. Sólo aclaran u oscurecen: en promedio **no cambian el color** de nada. Pesan 128 KB en total. Son
CC0 (libres) de [Poly Haven](https://polyhaven.com) (`walnut_veneer_02`, `oak_veneer_01`, `rough_linen`, `velour_velvet`,
`curly_teddy_natural`, `leather_white`, `denim_fabric`, `white_plaster_02`, `sandstone_cracks`, `leafy_grass`,
`jolcham_oak_bark_01`, `knitted_fleece`, `poly_wool_herringbone`, `beige_wall_001`) y de
[ambientCG](https://ambientcg.com) (`Metal009`, `Marble012`). Se arman con `herramientas/materiales.py`.

**Los monitos** (sus colores, su ropa y sus caras son los de siempre)

- **Anatomía** (`malla.js`): hombros, cintura, muslos, rodillas, pantorrillas, tobillos, muñecas y manos con su forma.
- **Inercia** (`inercia.js`): la falda, la ropa y el pelo largo se quedan atrás, se pasan y se asientan.
- **Cuadros de en medio** (`animador.js`): ya no salta de una pose a otra; en teléfonos lentos usa menos cuadros.
- **Movimientos nuevos**: el abrazo completo (sorpresa, brazos abiertos, paso, abrazo meciéndose y soltarse viéndose),
  acomodarse el pelo o la ropa, mecerse con las manos atrás, agacharse a acariciar, asomarse y tocar. Dormido respira, se
  acomoda y sonríe soñando; al despertar se levanta y se estira.
- **Miradas y emociones**: se voltean a ver, se contagian la risa, se sonrojan, se sorprenden con los truenos.

**Las cosas contestan** (`reacciones.js`): al tocarlas, lo blando se hunde, la planta se mece, lo duro da un golpecito y a lo
pulido le corre un destello (en las dos vistas). La tele se abre desde una rayita de luz y se cierra igual; el foco suelta su
pulso; las plantas se mecen cuando pasas junto.

**El gatito**: atiende a los dos, da vueltas entre los pies, se acerca cuando se abrazan, se asusta con los truenos y, si lo
tocas, tu monito camina, se agacha y lo acaricia. En el 3D ya también anda vivo.

**Rendimiento**

- En el 3D, girando o caminando se calculan menos pasos de sombra y de rebote; al quedarse quieto, todos. Entre cuadros sólo
  se repinta el polvo. Si el teléfono va lento baja hasta dos escalones y apaga el polvo. El horno trabaja en franjas.
- Medido caminando en celular simulado con el procesador 4 veces más lento, sin tarjeta gráfica: casi igual que la Fase 125
  (recámara: 15 a 20 cuadros por segundo contra 15 a 22; sala: 13 a 20 contra 17 a 22, más lenta sólo la primera vuelta).
- Máximo rendimiento, sin WebGL 2 o si se pierde: la casita se pinta como antes. Rendimiento usa el horno a media medida.

**Corregido**: en 3D la tele mostraba siempre la chimenea, hasta apagada (`_vivoAhora` en `vista3d.js`); la ventana brillaba
con todo y marco y dejaba una orillita blanca (`mapasDeVentana` en `pbr.js`); los espejos no reflejaban porque su vidrio
contaba como foco; las flores y las cortinas parpadeaban en 3D al cambiar de foto; el gatito en 3D estaba congelado.

**Pendiente**

- Falta probarlo en teléfonos reales (Android y iPhone): todo se probó en Chromium, en compu y con medidas de celular.
- Muñeca, Muñeco y Florecita son dibujos hechos a mano: tienen la luz, los espejos y las reacciones, pero no la malla con
  huesos ni la inercia de pelo y falda. Barrer y trapear siguen con su dibujo de antes.
- La inercia es del pelo largo, la ropa y la falda; los lentes, moños y gorros van fijos a la cabeza.
- En el espejo salen ustedes dos, no los muebles ni el gatito. Los objetos de código se alumbran, pero su material se adivina
  por su dibujo.
- El jardín y la terraza no tienen horno de luz ni 3D: llevan la luz por mueble, con la hora y el clima.

### Fase 127: todo contesta, vuela y pesa

**La ventana no se rompe** (`fisica.js`: `firme`, `sanar`): es una ventana. Al chocar con ella el vidrio vibra, le corre un
destello y el monito se soba; ya no se enchueca, no se cae, no aparece «reparar» y no se puede dejar en el piso. Las que ya
estaban dañadas en una casita guardada se componen solas al entrar.

**Los monitos** (`clips127.js`, `capas.js`, `utiles3d.js`, `vals.js`)

- **Trabajan con su malla**: barrer, trapear, aspirar, sacudir, regar y cocinar, con la herramienta en las dos manos. El polvo
  sale cuando la escoba jala y el golpe suena cuando pega, no por reloj.
- **Bailan juntos un vals** con vuelta («Bailar juntos»), y tienen acciones nuevas: emocionarse, llevar el
  ritmo y ver el celular en su menú; patear y estornudar les salen solos. Primero voltean los ojos y luego la cabeza. Cargados, cuelgan como péndulo.

**Físicas** (`vuelo.js`, `rodar.js`, `carga.js`)

- **Vuelo de verdad**: lo que avientas con el dedo o pateas sale con esa fuerza y rebota en el piso, las paredes, el techo, los
  muebles y los monitos (que se quejan), empuja lo ligero y puede quedarse encima de una mesa. Lo frágil se rompe al pegar
  fuerte. Tu amorcito ve el mismo vuelo.
- **La pelota** (cosa nueva, en Jardín, en seis colores) rueda como esfera: giran los gajos y la luz se queda quieta.
- **Lo de encima se va con su mueble**: al mover una mesa se lleva todo, que se ladea y se tambalea; si quitas la mesa, cae al
  piso. «Deshacer» regresa todo junto. Antes se quedaba flotando.
- **El peso se siente**: lo pesado se levanta menos, casi no se ladea y suena más grave. Las lámparas mecen también su luz.
- **El gatito** corre tras la pelota y le pega hasta tres veces; si tocas su platito, viene a comer.

**126 cositas con su propia respuesta** (`detalles.js`): antes todas daban el mismo golpecito. La bola de nieve nieva, el reloj de
arena se voltea, la cámara saca una foto, el perfume rocía, la máquina escribe, el alhajero toca su cancioncita, del vinilo salen
mariposas, el pizarrón dibuja un corazón, el pastel echa confeti, las lucecitas prenden en ola, el agua hace ondas… El vapor de
la taza, la niebla del difusor y las ondas del agua también pasan solitos. Se ven igual en el 3D, y tu amorcito ve lo que tocas.
Para agregar o cambiar una: la lista `DETALLE` (qué cosa, cuánto dura, qué pinta, cómo se mueve y qué suena).

**Corregido**: lo que caía o rodaba se salía de su lugar a media vuelta (el eje de giro se sumaba dos veces); la regadera del baño
y el macramé de pared no aparecían en el catálogo (su nombre chocaba con el de otra cosa) y la necesidad de bañarse mandaba a la
regadera de las plantas; en el jardín la pelota se perdía detrás de los árboles (ahora la copa se aclara).

**Probado** en Chromium, en compu y con medidas de celular: los siete cuartos en la vista normal y los de adentro en 3D, muñecos,
menos movimiento, los perfiles de gráficos y sin WebGL 2, sin errores. Caminando, con el procesador 4 veces más lento: 15 a 24
cuadros por segundo contra 14 a 20 de la Fase 126 (prácticamente igual).

**Pendiente**

- Falta probarlo en teléfonos reales (Android y iPhone).
- Lo que ve tu amorcito se probó mandando los avisos en una sola casita, no con dos teléfonos a la vez.
- Muñeca, Muñeco y Florecita hacen las acciones nuevas con sus dibujos de siempre, no con la malla de huesos.
- En el jardín las cosas que vuelan no chocan con los árboles ni con lo que pusiste (sí caen en un lugar libre).
- Los objetos de código tienen su propia respuesta sólo si la traen en su código.

### Fase 128: el polvo da cosquillas, cada quien con su voz y a la cama de verdad

**El polvo se siente** (`polvo.js`)

- Mientras más polvo haya en el cuarto, más estornudan: les pica la nariz, «A… a… a…» y ¡achís!, a veces dos seguidos. Las
  pelusas de junto salen volando, el otro dice «¡Salud!» y le dan las gracias. Con el cuarto limpio no estornudan.
- También estornudan sentados y acostados. Si el otro duerme, apenas murmura.
- Barrer o sacudir con mucho polvo levanta una nubecita y a veces da tos. En un cuarto sucio se ve el polvo flotando.

**Los diálogos** (`dialogo.js`, `platicas.js`, `sonidos.js`)

- **Cada quien tiene su voz**: el globito se escribe letra por letra y suena sílaba por sílaba, con la vocal que toca y la boca
  moviéndose. Preguntar sube al final, un grito va aprisa, en la cama se susurra. La voz se escoge en el Vestidor (la suya,
  grave, suave, agudita o sin voz) y se apaga en Ajustes con «Vocecitas al hablar».
- **El globito dice cómo lo dicen**: amor, grito, tristeza, pregunta, susurro o pensamiento. Sale arriba de su cabeza también
  sentados, acostados y en 3D, y no se enciman cuando están juntitos.
- **Platican solitos** de lo que pasa: la hora, la lluvia, la chimenea, el gatito, el polvo o antes de dormir. Se ve igual en los
  dos teléfonos. También con «Platicar» en el menú de tu amorcito; se callan si abres el chat y se apaga en Ajustes con «Que
  platiquen solitos». Para agregar una: la lista `PLATICAS`.

**A la cama** (`cama.js`)

- **Se acuestan paso a paso**: destapan su lado, se sientan, esponjan la almohada (a veces sale una plumita), suben los pies, se
  tapan y se van quedando dormidos. Al llegar el otro, le hacen campito.
- **La cobija es una tela calculada sobre sus cuerpos**: se abulta donde están, cae alrededor y respira con ellos. Se ve por los
  cuatro lados, con la cama volteada o girada.
- **Posturas** en el menú: de ladito, boca arriba, hecho bolita, sentado en la cabecera y abrazados.
- **Al levantarse** se estiran, bostezan, se tallan un ojo y la cobija se tiende. Quien se queda se acomoda a sus anchas.
- En la hamaca y el camastro también se menean hasta quedar a gusto.

**Y más**: el gatito brinca a la cama y se duerme a sus pies, se asusta con los estornudos y a veces estornuda él; los bostezos se
contagian; dormidos salen sus «z» y un ronquidito.

**Corregido**: al acostarse aparecían de golpe ya tirados un instante, y al pararse se enderezaban de lado; el choque de manos se
veía como golpe contra la pared en el otro teléfono; en el 3D el gatito no se movía a lo ancho del cuarto.

**Probado** en Chromium, en compu y con medidas de celular: los siete cuartos (los de adentro también en 3D), la cama por los
cuatro lados, Muñeca, Muñeco y Florecita, menos movimiento, «Máximo rendimiento» y sin WebGL 2, sin errores. Dormidos, con el
procesador 4 veces más lento, la cama ocupa unos 27 ms por segundo contra 23 a 45 de la Fase 127 (prácticamente igual).

**Pendiente**

- Falta probarlo en teléfonos reales y con dos teléfonos a la vez.
- La cobija de tela es sólo de la cama del catálogo; en camas de código o subidas por ustedes se acuestan como antes.
- El gatito se sube si la cama está a lo ancho del cuarto; si está girada de lado, duerme en el piso. Cada teléfono mueve a su gatito.

### Fase 129: los monitos originales y un jardín con viento de verdad

**Sólo los monitos originales**

- Muñeca, Muñeco y Florecita ya no están: ni en el Vestidor, ni su código, sus imágenes o sus generadores. Quien traía uno
  vuelve a su monito de siempre con su ropa y su peinado. (Siguen en el historial de git por si algún día los quieren.)

**El viento** (`viento.js`)

- Es un campo que viaja: cada ráfaga entra por un lado y va llegando a cada cosa a su tiempo. Cambia con el clima (brisa con
  sol, más con lluvia, fuerte en tormenta) y los dos teléfonos ven las mismas ráfagas.
- **Pasto simulado** (`pasto.js`): matas que se doblan con un resorte, se abren cuando alguien pasa y se vuelven a parar;
  espigas, tréboles, lavanda, amapolas, girasoles y espadañas en el río.
- **Copas hoja por hoja** (`copas.js`): cerezo, roble, frutales, pino, abedul y sauce ya no son bolas; se inclinan con la
  ráfaga y las hojas se voltean. Hay tres variantes de cada uno, y también los usan los árboles que ponen ustedes.
- **Lo de afuera se mece** (`aire.js`): macetas, árboles, hamaca, sombrilla, lucecitas, tendedero, alberca, columpio.

**Hojas, animales y ambiente**

- **Hojas con física** (`hojas.js`): caen planeando, ruedan con la ráfaga, flotan en el agua y vuelan si les pasas encima.
  También semillas de diente de león, polen, humo de la chimenea y neblina.
- **Animales** (`bichos.js`): pajaritos que bajan a picotear y se van si te acercas, mariposas que se posan en las flores,
  polillas en los faroles, libélulas y peces koi que a veces brincan. El chorro de la fuente son gotas que el viento avienta.
- Sombras de nubes sobre el pasto, rayos de sol entre las copas, luciérnagas que alumbran y dos ventanas prendidas de noche.
- Sonidos nuevos: brisa, pasto, arroyo, aleteo y campanitas.

**Objetos**

- **Nuevos**: tendedero, campanitas de viento, veleta de corazón y montón de hojas (para brincar, solos o juntos).
- La fachada tiene persianas, cortinas, jardineras con flores, toldo, faroles y hortensias. La fuente, las piedras, la
  huerta, los letreros, el seto y los arbustos se redibujaron con los mismos colores.
- **Físicas**: una pelota choca con los troncos (caen hojas), la fuente y las piedras; se frena en el pasto y salpica en el agua.
- El gatito sube a la cama aunque esté girada de lado, y afuera el polen a veces hace estornudar.

**Corregido**

- En la parte de abajo del jardín, el monito se alejaba de lo que ibas a usar: se usaba el límite de los cuartos.
- En el cajón de «Acomodar» muchas cositas salían incompletas o vacías: el árbol sin copa, las flores sin flores, la guirnalda,
  las estrellas, el neón, el reloj sin manecillas, el refri y el ropero sin puertas, los ventiladores sin aspas.
- La barra de «Acomodando» se transparentaba demasiado y la palomita de «Listo» casi no se veía.
- Al abrir la casita con alguien dormido en el 3D ya no se asoma un instante el monito plano.

**Probado** en Chromium, en compu y con medidas de celular: los siete cuartos (los de adentro también en 3D), los cuatro climas,
de día y de noche, acomodando, los perfiles de gráficos, menos movimiento y sin WebGL 2, sin errores. Los 291 dibujos del
catálogo se revisaron uno por uno. El jardín va a unos 50 cuadros por segundo contra 52 de la Fase 128; con el procesador 4
veces más lento, entre 5 y 6 contra 5.6 a 7.2 (en esta computadora de prueba, sin tarjeta gráfica).

**Pendiente**

- Falta probarlo en teléfonos reales y con dos teléfonos a la vez.
- Con «Máximo rendimiento» o menos movimiento, el pasto y las copas se ven, pero quietos.
- El jardín no tiene vista en 3D. Cada teléfono mueve a sus animales y a sus hojas sueltas: no son los mismos en los dos.

### Fase 130: sonidos de verdad

**De dónde salen**

- Los sonidos de fábrica ya no se inventan con osciladores: son **grabaciones reales** de dominio público (CC0), casi 400,
  recortadas, limpiadas y niveladas. Están en `EditorDev/assets/sonidos/` (147 archivos, 17 MB; cada uno se baja sólo cuando
  hace falta) y sus autores en `CREDITOS.md`. La consola de juegos es la única que sigue sonando a cartucho, a propósito.
- Casi todos traen varias tomas que se barajean: ningún pasito, plato o puerta suena dos veces seguidas igual.
- **Avisos y canciones** (vals, bossa, fiesta, piano y guitarra) tocados con instrumentos grabados: arpa, marimba, celesta,
  cuerdas, flauta, contrabajo, guitarra de nylon.
- **Las voces** son vocales dichas por personas, una de él y una de ella, y otra en secreto. Antes eran un zumbido sintético.
- Para rehacerlos: `python3 herramientas/sonidos-reales/hacer.py [nombres]` (las recetas, en `recetas.py`).
- **Tus archivos siguen mandando**: lo que pongan en `assets/sonidos-casita/<nombre>/` se oye en lugar del de fábrica.

**El motor** (`sonidos.js`)

- Cada cosa suena del lado de la pantalla donde está; lo lejano llega más opaco. Cada cuarto rebota distinto (el baño brilla,
  la recámara casi no) y el ambiente baja un poquito cuando alguien habla.
- Los pasos cambian con el piso (madera, mosaico, alfombra, pasto) y lo que cae, con su material (tela, madera, metal, vidrio).
- Nuevos: barrer, trapear, aspirar, sacudir, soplar velas, teclear, ronroneo, pelota y fuente.

**El ambiente** (`ambiente.js`)

- Ciudad, ciudad de noche, barrio con pajaritos, grillos, lluvia, lluvia en la ventana, ventarrón y fogata, según el cuarto,
  la hora y el clima. De vez en cuando, un carro que cruza, un perrito, un tren, un avión, una campana o un búho.
- Se apaga aparte en Ajustes: «Ambiente (ciudad, pajaritos, lluvia, viento)».

**Corregido (lo que sonaba a pedos y explosiones)**

- Un carro oído a través de la pared perdía sus agudos y quedaba en puro retumbo. Ahora la distancia también quita los graves.
- Se cambiaron las tomas que un reconocedor de sonidos confundía con explosiones o pedos (carro, ciudad, cortina, lluvia en la
  ventana, comer, alberca, entre otras) y la voz sintética.
- El eco de los cuartos le dejaba a cada pasito una cola grave, como de cohete lejano: ahora el eco no lleva graves.
- Los golpecitos (pasos, puertas, mesa) traían picos de hasta el doble del máximo: ahora cada sonido tiene su techo.
- Si la lista de sonidos no llega por mala señal, se vuelve a pedir sola.

**Probado** en celular y computadora simulados: los 144 sonidos, uno por uno dentro del juego (suenan y ninguno satura); la
mezcla real grabada por cuarto, hora y clima y revisada con dos redes que reconocen sonidos (CLAP y YAMNet); archivo propio,
faltante, roto y sin señal; interruptores; cerrar la casita; sin WebGL 2. Los cuadros por segundo, igual que antes.

**Pendiente**: nadie los ha oído con oídos humanos ni en un teléfono de verdad. Los más flojos para el reconocedor son los de
tela (cobija, abrazo, sentarse), el libro y las hojas. Los truenos, como los de verdad, sí se parecen un poco a una explosión.

### Fase 131: el mundo de afuera (y dos maneras de verlo)

El portón del jardín ya se abre: se sale **caminando** a un mundo de 1.2 × 1.2 km, sin pantallas de carga entre un lugar y otro.

**Cómo se ve: pixel art o realista**

- **Pixel art** (como viene de fábrica): el mundo se dibuja como la casita y el jardín, con los mismos verdes, los mismos árboles
  del patio, luz por escalones, contorno del color de cada cosa y cuadritos parejos en toda la pantalla.
- **Realista**: el estilo que se hizo primero, **guardado completo**, con sus texturas, sus luces y sus árboles.
- Se cambia al momento, sin salir: en el **cuaderno** (botón de arriba) → «Cómo se ve»; en la casita, **Ajustes → Gráficos → El mundo
  de afuera**; o con la tecla **V** en la computadora. Cada aparato recuerda el suyo. Las fotos salen en el estilo que esté puesto.
- Si no hay señal para bajar el otro estilo, avisa y se queda como estaba. En pixel art se bajan unos 9.5 MB; en realista, unos 13.6.

**Qué hay**

- **Nuestra casa** en 3D con su patio, su cerca y su buzón, y el camino de tierra que sale de ahí.
- **El bosque**: pinos, abetos, jacarandas, flores y helechos que se mecen; venados, zorro, pájaros y mariposas. Mientras más
  adentro y más noche, más raro se pone: ruidos, sombras, hojas de un diario, una historia con su final.
- **La cueva**: seis cuartos unidos por túneles, con agua, estalactitas y pinturas de manos. La antorcha se recoge en la entrada.
- **Pueblo Luciérnaga**: iglesia, librería, correos, café, panadería, florería, abarrotes, fonda, antigüedades, taller y casas,
  todas con interior. Su gente tiene horarios, trabajo y cosas que contar, y saluda por turnos sin repetir lo que otro dijo.
- **Carreteras** con puentes, letreros y doce modelos de coche que respetan su carril, frenan y prenden sus luces.
- **La costa**: playa, muelle, faro al que se sube, galeón, caleta, pozas, delfines y tortugas.
- **Cuaderno** con mapa que se va dibujando, 27 lugares y 43 secretos. Hora y clima iguales a los de la casita.
- **De a dos**: si los dos salen, se ven, se hablan, se hacen gestos y se toman de la mano.

**Los controles**: lado izquierdo para caminar, derecho para mirar (o WASD y ratón); brincar; el botón de la mano para usar lo que
esté cerca (E). «Atrás» dos veces regresa a casa.

**Dónde está cada cosa**

- `components/casita/afuera.js` (la puerta entre la casita y el mundo) y `components/casita/mundo/`: `index.js` (todo junto), `trazo.js`
  (dónde está cada cosa), `base.js` (materiales, luz y **el cambio de estilo**), `pixel.js` (la pantalla en pixel art).
- En cada material, lo de pixel art va entre `#ifdef PIXEL` y lo realista queda en el `#else`, intacto.
- Imágenes: `assets/mundo/` (realista) y `assets/mundo/px/` (pixel art). Autores en `assets/mundo/CREDITOS.md`.
- Para rehacer las de pixel art, desde `herramientas/mundo/` y después de `npm install`: `node pixel-arboles.mjs`, `pixel-plantas.mjs`,
  `pixel-suelos.mjs` y `pixel-nubes.mjs` con la carpeta de salida; y `pixel-pinturas.mjs <assets/mundo> <salida>`.

**Corregido al final**

- En el celular, cuando el juego bajaba la resolución para ir fluido, el mundo en pixel art se encogía en una esquina.
- La lluvia y la nieve casi no se veían. Dos vecinos podían decir la misma frase a la vez.
- En el celular, los botones de arriba tapaban la tachita del cuaderno.

**Probado** en celular y computadora simulados: salir y volver por el portón; los dos juntos; cambiar de estilo de ida y vuelta, con y
sin internet; las 183 cosas que se pueden tocar; entrar a las 21 casas; las fotos; el cuaderno, los gestos y el botón «atrás»; y que sin
WebGL 2 avise y la casita siga igual. El estilo realista se comparó en
seis lugares con el de antes y salió igual.

**Pendiente**: no se ha probado en un teléfono de verdad, así que falta saber qué tan fluido va en cada uno (si va lento: Ajustes →
Gráficos, un nivel menos). Los letreros de las tiendas se escriben con letra normal en los dos estilos.

### Fase 132: el mundo de afuera con la cámara de siempre

El mundo de afuera ahora se ve y se juega **igual que la casa y el patio**: de frente y un poco de arriba, con la casa al norte y el
portón al sur. Así viene de fábrica. Al cruzar el portón ya no hay cambio de pantalla: el mapa sigue.

**Qué hay**

- **La misma cámara, tamaño y estilo** en todo el mundo: bosque, pueblo, playa, cueva e interiores. Con dos dedos se acerca o se aleja un
  momento, igual que en la casita.
- **Cruzar el portón caminando**, de ida y de regreso. Lo que se ve del jardín desde afuera es el jardín de verdad, con sus cosas.
- **La misma jugabilidad**: tocas y tu monito llega rodeando lo que haya (o dejas el dedo puesto y te sigue); tocas a una persona y va a
  platicar; te tocas a ti y salen tus acciones; tocas a tu pareja y salen las de los dos.
- **Los mismos botones**: Mensajes, Vestir, Acomodar, Más y la barra de necesidades. La ropa que se cambia afuera se ve al momento.
  (Acomodar, afuera, lleva de regreso al jardín: los muebles se ponen en la casa y el patio.)
- **Las necesidades siguen afuera**: en la fonda, el café, la panadería y los abarrotes quien atiende les convida; en el café y la fonda
  hay baño; nadar los deja limpios, y la hamaca y los camastros de la playa descansan.
- **Nada tapa a tu monito**: los techos se abren al entrar, y árboles, paredes y piedras se transparentan a su alrededor.
- **Viajes desde el cuaderno**: «Ir caminando a…» lleva por caminos y puentes a los lugares que ya conocen.
- **Lo anterior no se quitó**: la cámara detrás del monito y el estilo realista siguen. Se cambia en el cuaderno → «La cámara», en Más, o en
  Ajustes → Gráficos. Cada aparato recuerda la suya.

**Dónde está cada cosa** (en `components/casita/mundo/`)

- `siempre.js` (la cámara) · `umbral.js` (el jardín de verdad, visto desde afuera) · `ruta.js` (por dónde se va al tocar) · `dibujado.js`.
- `../afuera.js`: cruzar el portón, los botones y las necesidades de siempre.

**Corregido**

- Al alejar el jardín con dos dedos quedaba una franja más clara a la derecha y abajo. El nombre del lugar salía cortado.
- La arena tenía un dibujo de rayas, la fuente de la plaza y el mar tenían huecos, y el cerro tapaba la cueva por dentro.
- Con los dos afuera, el monito de la pareja podía salir doble: en el camino y en el jardín.
- En realista, si el juego bajaba la resolución, la imagen se deformaba un poco. Un vecino avisaba de la lluvia estando bajo techo.

**Probado** en celular y computadora simulados: cruzar el portón de ida y vuelta; los lugares principales, de día y de noche; platicar,
tomar algo e ir al baño en el café, cambiarse de ropa, viajar desde el cuaderno y caminar en la cueva; las dos cámaras con los dos estilos; dos personas a la
vez, que se ven, se hablan y se tocan; y que sin WebGL 2 avise y la casita siga igual.

**Pendiente**: no se ha probado en un teléfono de verdad. En la máquina de pruebas, que no tiene tarjeta gráfica, la cámara de siempre tarda
entre 15 y 45 % más por cuadro que la de atrás. Si va lento: Ajustes → Gráficos, un nivel menos.

### Fase 133: un mundo vivo, más grande y con coches que sí se manejan

Todo esto es para **la cámara de siempre**. La cámara de atrás y el estilo realista se quedaron como estaban.

**El mapa** mide ahora 1,920 × 1,920 m (antes 1,200): más de dos veces y media el terreno, con **16 lugares nuevos**. El **Bosque Viejo**,
al poniente, es para explorarse: la osera, el gigante caído, la troca que se tragó el bosque, el claro de los hongos, el pantano, la torre del
vigía, el campamento de los leñadores y la casa del árbol. Además: la playa del poniente, **Puerto Farolito**, el **Rancho El Encino**, la
laguna de los patos, el deshuesadero, el mirador de la sierra, más carretera, y en la cueva dos cuartos (los cristales y el río de abajo) con
otra salida.

**La vida**

- **69 animales e insectos** en pixel art, con ocho rumbos y sus movimientos: andan, pastan, corren, se echan, vuelan, planean, nadan y se
  trepan a los árboles. Los dibuja el propio juego (no son imágenes), en un obrero aparte para no trabar nada.
- Siempre hay alguien cerca, según **el lugar, la hora y el clima**: búhos, mapaches, murciélagos y luciérnagas de noche; sapos y caracoles con la
  lluvia; gaviotas y cangrejos en la playa; patos y libélulas en el agua. Las crías siguen a su mamá y las parvadas levantan el vuelo juntas.
- **Acariciar** (los perros y los gatos luego los siguen) y **montar a caballo**: primero acarícienlo; luego trota, galopa y brinca.
- **Buscar** entre ramas, arbustos, hojas, piedras, hongos y conchas: salen animales, cosas de comer o uno de los diez tesoros del cuaderno.
- El oso dormido y el toro se enojan si corren junto a ellos.
- **Gente** que camina, corre, pasea a su perro o va en pareja. Saluda, platica según dónde anda y se quita de los coches.
- **El álbum de animales**, en el cuaderno: se llena solo con lo que van viendo.

**Los coches**

- Manejar con **física**: motor por velocidades, agarre distinto en asfalto, tierra, arena, lodo y agua, derrape, peso, choques que abollan y
  cristales que se rompen. En el teléfono, el dedo hacia donde quieren ir; en la computadora, W A S D y Espacio; también con control.
- **Gasolina**: se acaba. Se carga en la gasolinera, se lleva un bidón o se empuja el coche a pie. En el taller lo arreglan.
- **Llevarse uno**: a los estacionados se les rompe el vidrio y se juntan los cables; a los que van pasando se les baja al conductor. A
  veces suena la alarma o el conductor se les escapa.
- **Patrullas**: de una a cinco estrellas según lo que hagan y quién los vea. Si se esconden, los pierden; si los alcanzan, multa y a la calle.

**Golpes y caídas**: puños y patadas (botón de la mano; Q y Z), gente que se defiende o corre, y caídas con física (*ragdoll*) al tumbarlos,
atropellarlos o si un coche les pega a ustedes. Sin sangre: todos se levantan. A los niños y a su pareja no se les puede hacer daño.

**Dónde está cada cosa** (en `components/casita/mundo/`)

- `esculpe.js` (el escultor de figuras en pixel art) · `especies.js` (cada animal, insecto y mata) · `obrero.js` (las dibuja aparte).
- `vida.js` (quién sale y cómo se porta) · `trato.js` (acariciar, buscar, montar, álbum) · `caminantes.js` (la gente).
- `manejo.js` (coches) · `robo.js` (llevárselos y patrullas) · `golpes.js` (golpes y ragdoll) · `viejo.js`, `lejos.js` (lugares nuevos).

**Corregido**

- En la cámara de siempre los árboles echaban la sombra de todo su recuadro; ahora es su silueta. Y la luz del pasto cambiaba en línea recta.
- Las sombras se centran en lo que se ve y alcanzan toda la pantalla cuando la cámara se abre.

- El caballo y la moto de la pareja se ven bien desde el otro teléfono (salía hundida), y empujar el coche a pie ya no se frenaba solo.

**Probado** en celular y computadora simulados: romper el vidrio, juntar los cables, bajar al conductor y la moto; manejar con dedo y con
teclado; quedarse sin gasolina, el bidón, la gasolinera y el taller; la alarma, escaparse de la patrulla y que los detengan; atropellar gente,
vacas, caballos, perros y gallinas; golpes, patadas y levantarse; acariciar, buscar, montar y brincar; el álbum; la cueva, la playa, el pantano, el rancho y el
bosque de noche. También lo de antes: el portón, el pueblo, los cafés, los viajes, dos personas a la vez, las otras cámaras y estilos (sin
cambios) y sin WebGL 2.

**Pendiente**: no se ha probado en un teléfono de verdad ni con un control de verdad. En la máquina de pruebas (sin tarjeta gráfica) lo vivo
agrega entre 5 y 11 % por cuadro (la medición varía), y la cámara de siempre tarda ya entre 39 y 64 % más que la de atrás; lo más pesado es el
bosque. Los animales y los peatones son de cada aparato: su pareja ve su coche o su caballo, pero no los mismos animales ni
a quién tumbaron. Si va lento: Ajustes → Gráficos, un nivel menos.

### Fase 134: México en cada rincón, gente con quehaceres y un mundo que se defiende

Todo esto es para **la cámara de siempre**. Las otras cámaras y el estilo realista se quedaron como estaban, y **las canciones que ya estaban
no se tocaron** (`musica-baile`, `musica-cuna`, `musica-fiesta` y el vals del quiosco).

**Música y ambiente**

- **Nueve canciones nuevas** de estilo mexicano (son, marimba, organillo, bolero, danzón, norteña, banda, jarocho y cempasúchil), compuestas
  para el juego y repartidas **por lugar y hora**: el organillo al mediodía, la marimba en la tarde, el mariachi en la noche, el bolero en la fonda…
  Se oyen más fuerte conforme se acercan. **Radio** en los coches, con cinco estaciones.
- **Campanas** nuevas (la hora, el repique y el toque de duelo) y sonidos de calle grabados: el mercado, el comal, el gas, el afilador, el camotero.

**El pueblo**: murales, macetas de talavera, la fuente con azulejos, el puesto de **tacos de Lalo** (se puede cenar ahí), aguas frescas, el
**dominó** (se puede jugar), la canchita, un alebrije, la **piñata** (se le pega hasta romperla), el **camposanto con su ofrenda** y los músicos
(se les puede echar una moneda). Con **menos** animales, insectos y matas que antes: nada crece sobre el empedrado.

**La gente** camina y corre con pasos que sí coinciden con lo que avanza, y cada quien a su modo. Tienen **mandados de varias paradas**: Ramón
reparte el pan, Ana lleva flores a la iglesia y a la ofrenda, Nico repara, Fermín toca la campana, los niños juegan pelota, otros van al dominó
o por tacos, y otros nomás pasan el rato.

**Los coches y la moto**: adentro del coche ya no se ve el monito. En la moto, las manos van en el manubrio y los pies en los estribos, se
inclina en las curvas y baja el pie al parar. Bocina distinta para cada uno, luces bajas y altas, direccionales, luz de freno y un control más firme.

**Armas, vida y policías**

- **Dónde están**: el bate y la pistola junto a la gasolinera; la escopeta en el Rancho El Encino. Botón de las flechas (o teclas 1 a 4) para
  cambiar, botón de la mira (o Q) para disparar y R para recargar. Apunta solo a quien tengan enfrente.
- **Su vida** sale arriba a la izquierda. Con poca, el monito cojea, se agarra la herida, gotea y se oye el corazón. Se cura descansando,
  comiendo o **con un abrazo**. Si se acaba, despiertan en el lugar más cercano con la mitad de los cartuchos.
- **La gente** levanta las manos, se tira al piso o corre; puede quedar herida o morir, y regresa al rato.
- **La policía**, según las estrellas: con una quiere detenerlos; si se resisten, macana; si traen arma, o con cuatro estrellas, dispara. Se
  abren en abanico, buscan línea de tiro, se cubren para recargar y no disparan si un niño o su pareja está en medio.
- A **los niños y a su pareja no se les puede hacer daño**. Cerca de la casa y adentro de los lugares no se dispara.

**Dónde está cada cosa** (en `components/casita/mundo/`): `armas.js` (armas, vida, heridas y cabeza de los policías) · `mexico.js` (el pueblo y
los músicos) · `musica.js` (qué suena, dónde y a qué hora) · `moto.js` (la postura en la moto) · `gente.js` y `pueblo-textos.js` (mandados y horarios).
Las canciones se hacen con `herramientas/sonidos-reales/mexico.py`.

**Corregido**: las gorras salían siempre rosas; la luz de los faros no se veía; la moto casi no se inclinaba y se barría sola; el coche de la
pareja se quedaba atrás; y una piedra podía ganarle el botón a las cosas importantes.

**Probado** en celular y computadora simulados: recoger, cambiar, disparar sosteniendo y recargar con toques y teclas de verdad; civiles
heridos, con las manos arriba y muertos; niños a salvo; policías con 1, 2, 3, 4 y 5 estrellas; morir a pie y adentro del coche; curarse; la
rutina de los vecinos a las 7, 11, 16 y 18 h sin que nadie se atore; los músicos a su hora; la piñata; dos personas a la vez (arma, herida,
moto y coche de la pareja); los juegos y cuartos de antes, las otras cámaras y sin WebGL 2.

**Pendiente**: no se ha probado en un teléfono de verdad, y los sonidos no los ha oído una persona en esta fase, sólo se revisó que suenen
cuando toca. Los heridos y los policías son de cada aparato: su pareja ve el arma, los disparos y las heridas del otro, pero no a los mismos policías.

### Fase 135: cámara que se acomoda, diez armas y vecinos que reaccionan

Todo esto es para **la cámara de siempre**, en pixel art. Las otras cámaras y el estilo realista se quedaron como estaban.

**Cámara y pantalla**

- El encuadre cambia según lo que pasa: paseando, adentro de un lugar, manejando (se abre con la velocidad) o con un arma de tiro en la mano.
- **Acostado** se ve más lejos: el cuarto completo en la casita y unos 20 metros del mundo afuera.
- Hambre, sed, baño, higiene, sueño y ánimo en una fila compacta; al tocarla salen los detalles.

**Cómo se mueve tu monito**: en «Más», **«Cómo te mueves»**: *tocar* (camina a donde toquen), *palanca* en pantalla, o *arrastrar el dedo*
(te sigue). Sirve igual en la casita, el jardín y el mundo. En computadora también con WASD o las flechas, adentro y afuera.

**Coches e interiores**: coches completos por fuera, con vidrios, rines, luces y sombra; **flechas en pantalla** para manejar, que se pueden
combinar; y una física más firme. Las casas y locales tienen sus muebles, su papel tapiz y su luz, y se descubren completos al entrar.

**Diez armas, listas desde que salen**: puños, bate, pistola, escopeta, macana, machete, revólver, treinta-treinta, metralleta y resortera. Se
escogen con el botón de las flechas, con **X** o con las teclas **1 a 0** (mientras escogen, todo va en cámara lenta). Las cajas de tiros
surten a todas.

**Golpes y daño**

- Combo de cinco golpes, tres tajos con las armas de mano y golpes al que está en el piso. La gente se cubre, esquiva y contesta.
- Importa dónde pega: se mancha la ropa, cojean, se agarran el brazo y dejan rastro. Quien queda muy mal **agoniza** en el piso: lo pueden
  salvar con el botón **Ayudar**, o se muere. Llega un conocido a hincarse y queda una cruz con su veladora.
- A **los niños y a su pareja no se les puede hacer daño**. Cerca de la casa y adentro de los lugares no se dispara.

**Los vecinos**

- Traen cosas en la mano según el lugar, la hora y el clima (azadón, escoba, canasta, ramo, caña, leña, café, celular, periódico, bastón…) y
  las usan: cavan, barren, pescan, jalan la red. Con lluvia sacan la sombrilla y de noche la linterna.
- **Platican** cuando se topan; las parejas, mientras caminan; y algunos van hablando por teléfono.
- Si alguien los ve hacer algo malo, se aparta y **marca a la patrulla**. Si se le acercan o le apuntan antes de que termine, no llega nadie.
- A veces un vecino corre a **auxiliar** al herido y lo salva.
- Se defienden con lo que traen; unos cuantos sacan un machete o un bate. Con el susto se les cae lo que cargan.
- Quien los vio **se acuerda** como un minuto y se aparta. Con un arma en la mano, los ponen nerviosos.

**La policía** se cubre tras la patrulla, se asoma por turnos, rodea, busca donde los vio por última vez y se regresa si los pierde. Su puntería
depende de la distancia, la luz, el movimiento y cuánto lleva apuntando, y no dispara desde donde no se alcanza a ver.

**Animales y gente en su lugar**: nada amontonado al salir de casa; caballos y burros en ranchos y potreros.

**Rendimiento**: el mundo se suelta completo de la memoria al salir, la gente se arma por partes, las sombras y el pasto sólo se hacen donde se
ven y la calidad se ajusta sola.

**Dónde está cada cosa** (en `components/casita/mundo/`): `siempre.js` (encuadres) · `armas.js`, `arsenal.js`, `armeria.js` (armas, selector y
dibujos) · `golpes.js` y `heridas.js` (golpes y daño) · `enseres.js` (lo que trae la gente) · `animo.js` (llamar, auxiliar, acordarse) ·
`caminantes.js` (quehaceres y pláticas) · `robo.js` (patrullas). Los dibujos se hacen con `herramientas/armas-pixel.py` y `herramientas/enseres-pixel.py`.

**Probado** en celular (parado y acostado), tableta y computadora simulados: las diez armas con toques y teclas de verdad, el selector, los tres
modos de moverse, las flechas con varios dedos, heridos, auxilio y muertes, la llamada completa y cortada, policías con pocas y muchas estrellas, dos
personas a la vez, la casita de siempre, el estilo realista, sin WebGL 2, y un rato largo de pleitos y cambios de lugar sin errores.

**Pendiente**: no se ha probado en un teléfono de verdad. Los vecinos, los heridos y los policías son de cada aparato: su pareja ve el arma y
los disparos del otro, pero no a los mismos vecinos.

## Cómo está hecho

```
EditorDev/
├── index.html · app.js     el editor y su arranque
├── core/        modelo.js (cómo es un librito) · estado.js (la única puerta para cambiarlo)
├── history/     historial.js (deshacer/rehacer por parches)
├── storage/     db.js (IndexedDB: proyectos, páginas y archivos por separado) · autoguardado.js
├── assets/      biblioteca.js · optimizar.js · dibujos.js · selector.js · librito.js (el librito de siempre)
├── canvas/      lienzo.js (selección, transformaciones, límites, hoja automática) ·
│                gestos.js (un cuadro por movimiento, nodos reciclables) · guias.js (imán, reglas)
├── pages/       panel.js (lista con miniaturas)
├── templates/   plantillas.js
├── timeline/    linea.js (línea de tiempo tipo editor de vídeo)
├── audio/       mezclador.js (MusicaDev, pistas con onda, «ducking») · sonidos-editor.js
├── html/        editorHtml.js (HTML completo en un bloque) · importar.js (hacer editable, importar el librito)
├── export/      zip.js (escribir y leer .zip) · exportar.js · abrir.js
├── componentes/ catalogo.js (lo que hay en assets/) · analizar.js (zona táctil y fondo, sin tocar nada)
├── components/  lateral.js (cajón que sigue al dedo) · guardas.js (comportarse como app) ·
│                ui.js · inspector.js · paneles.js · barra.js (contextual) · iconos.js (SVG) ·
│                acciones.js · vista.js · inicio.js · teclado.js ·
│                hoja.js (hojas con asa y resorte) · pantalla.js (teclado virtual, orientación) ·
│                morfo.js (repintar sin parpadeo) · prueba.js · salir.js · ajustes.js · ayuda.js ·
│                menu-principal.js · exportar-menu.js · detallitos.js · chat.js (Mensajitos) · cuenta.js · myn.js (M.YNTHN)
│   └── secciones/  animar · efectos · transiciones · giphy · audio · html · fondo · navegacion
├── sw.js · manifest.webmanifest · iconos/   el editor como app: notificaciones push con su ícono
├── recursos/    extras.js (animaciones, transiciones, efectos y fondos propios o de assets/)
├── integraciones/ giphy.js (clave protegida) · gif.js (leer GIF, quitar fondo → APNG) · servidor.js (M.YNTHN)
├── runtime/     EL REPRODUCTOR: rt-base · rt-render (y la hoja automática) · rt-anim (y el tiempo) ·
│                rt-comps · rt-3d (WebGL2) · rt-trans · rt-toques (efectos al tocar y zonas) · rt-musica ·
│                rt-player · librito.css · reproductor.html
├── estilos/     cuaderno · retromylove · baddie (cada uno: estilo.css, imágenes, fuentes/, musica/, musica.txt)
└── styles/      editor.css (la base de todo) · myn.css (menú principal, Exportar, Detallitos)
```

- Reusa del libro `src/utils/dom.js` (`el`), `src/core/Emitter.js`,
  `src/utils/color.js`, las paletas de `src/data/paletas.js` y las listas de
  `src/data/contenido.js`, `manifest.js` y `chapters.js`.
- El reproductor (`runtime/`) son guiones clásicos (no módulos) para que el
  .zip abra también como archivo suelto en el teléfono.
- `herramientas/verificar.mjs` revisa también la sintaxis de todo `EditorDev/`.
- `herramientas/catalogo.mjs` (lo llama `contenido.mjs`, también en GitHub a
  cada subida) escribe `assets/catalogo.js` con lo que hay en `assets/` y en
  `musica assets/`.
- Separación: **interfaz** (components/, canvas/), **motor del libro**
  (runtime/: el mismo para el lienzo, la vista previa y el .zip), **assets**
  (componentes/, assets/), **datos** (core/, storage/, history/), **exportar**
  (export/). Los componentes viven en su propio documento (su CSS y su JS no
  tocan ni el editor ni los demás).
- Los borradores viven en el navegador (IndexedDB). Si borras los datos del
  sitio, se borran: con tu cuenta de M.YNTHN cada guardado a mano deja una
  copia en tu carpeta del servidor, y el .zip sigue sirviendo para guardarlos.
