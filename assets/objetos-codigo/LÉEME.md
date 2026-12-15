# Objetos de código de la casita

**Cualquier objeto hecho con código** (una página HTML5 completa o un dibujo SVG) que pongas en la carpeta de su lugar
sale solo en «Acomodar» de Nuestra casita, y se porta como los demás: se pone, se mueve, se voltea, se tira, se rompe
(si es de vidrio o decoración), se levanta, brilla y se ve en el cuarto en 3D.

## Cómo se llama el archivo

```
Pon aquí objetos hechos con código: un archivo .html (una página HTML5 completa, con su CSS y su
JavaScript: efectos, canvas, animaciones, brillos…) o un dibujo .svg. Salen solos en «Acomodar» de la casita,
en esta categoría.

El nombre lleva puntitos:   nombre.material.html   (o .svg)

  material = vidrio       se rompe si se cae o si lo patean corriendo (deja vidrios que se barren)
             decoracion   se patea y rueda; si es alta se vuelca; si cae de alto se rompe
             mueble       pesado: no se patea ni se rompe; al caer retumba
  extras   = .brilla      brilla (y de noche alumbra)        .pared   se cuelga en la pared
             .fijo        va fijo en la pared (una ventana): no se mueve ni se cae
  alto     = @150 en el nombre (por ejemplo  florero@150.vidrio.html)

Ejemplos:   lampara-de-lava@150.vidrio.brilla.html     reloj.decoracion.svg     ropero.mueble.html

Un objeto con sus vistas en varios archivos (se juntan solos y se usan al girarlo y en el 3D):
            lavamanos.mueble.html  lavamanosVistaLateralIzquierda.mueble.html
            lavamanosVistaTrasera.mueble.html  lavamanosVistaLateralDerecha.mueble.html
```

## Dónde va

Cada carpeta es un lugar de la casa (y una categoría de «Acomodar»):
- `sala/` — Sofás, sillones, mesitas, teles, lámparas…
- `cocina/` — Refris, estufas, alacenas, mesas…
- `recamara/` — Camas, roperos, burós, tocadores…
- `bano/` — Tinas, lavabos, regaderas…
- `estudio/` — Escritorios, libreros, sillas…
- `terraza/` — Muebles de afuera, asadores, hamacas…
- `jardin/` — Árboles, bancas, columpios, fuentes…
- `cositas/` — Cosas chiquitas que se cargan con la mano
- `adornos/` — Adornitos para poner encima de los muebles
- `plantas/` — Macetas y plantitas
- `pared/` — Lo que se cuelga en la pared: cuadros, repisas, relojes…
- `limpieza/` — Escobas, cubetas, trapitos…

## Qué puede hacer tu .html

- **Todo lo de una página**: CSS, animaciones, `<canvas>`, JavaScript, brillos. Corre **aislado** (en su propia cajita,
  sin acceso a la casita ni a tus datos), con el fondo transparente y del tamaño del objeto.
- **Ponlo todo en un solo archivo** (el CSS y el JS adentro). Si usas imágenes, déjalas junto al archivo (en una carpetita
  del objeto) con rutas relativas.
- **Se entera de lo que pasa** (opcional): la casita le pone a `<html>` estos atributos y le manda el evento `casita`:
  - `data-on="si"` / `"no"`: lo tocaron y quedó prendido o apagado (cada toque cambia).
  - `data-noche="si"`: es de noche en la casita.
  - `data-toque`: aparece un instante cada vez que lo tocan (para un brinquito o unas chispas).
  - `addEventListener("casita", (e) => …)` con `e.detail` = `{ on, noche, toque }`.
- **Su foto** (para la vista 3D y la miniatura de «Acomodar») se saca sola de lo que dibuja al cargar.
- **Sin `<meta name="tamaño">`** se dibuja en una pantalla grande (600×600) y la casita mide lo que de verdad dibuja
  (su caja) para que quepa en el objeto, parado en su base, con el ancho de su forma. Así sirve un HTML hecho para verse
  solo en el navegador.

## Objetos de juego (con su control, como `window.TV`)

Si tu archivo trae un objeto global con sus botones —`hideUI`, `setSmooth`, `on`, `off`, `toggle`, `isOn`,
`setRotation`… (al menos tres), como `window.TV`, o `window.OBJETO`— la casita lo usa sola:

- **Arranca como `?game=1`**: llama `hideUI()` y `setSmooth(false)` (adentro de la casita no hay dirección con
  parámetros; también puedes revisar `window.CASITA`, que ahí siempre existe).
- **Tocarlo lo prende o lo apaga** con `on()` / `off()` (o `toggle()`), y se guarda como los demás objetos.
- **Girarlo en «Acomodar» lo gira de verdad** con `setRotation(0 | 90 | 180 | 270)` (con una vuelta suave).
- Lo demás (`setPosition`, `setScale`, `setRotation3D`, `el`, `wrap`…) queda para tu propio código.

## Lo que hay ahora

| Lugar | Nombre | Material | Tamaño | Archivo |
| --- | --- | --- | --- | --- |
| adornos | Libro Mágico | decoracion | 48×56 | `adornos/libroEditable.Objeto.html` |
| bano | Lavadora | mueble | 105×124 | `bano/Lavadora.Mueble.html` |
| bano | Lavadero | mueble | 109×128 | `bano/lavamanos.Mueble.html` |
| pared | Corazón de neón | decoracion · brilla · pared | 150×110 | `pared/corazon-neon.decoracion.brilla.html` |
| recamara | Ropero de estrellitas | mueble | 120×170 | `recamara/ropero-de-estrellitas@170.mueble.svg` |
| sala | Aire Acondicionado | mueble · pared | 34×40 | `sala/Aire Acondicionado.Editable.mueble.html` |
| sala | Lámpara de lava | vidrio · brilla | 70×150 | `sala/lampara-de-lava.vidrio.brilla.html` |
| sala | Mueble con Cajoncitos | mueble | 102×120 | `sala/MuebleCositas.Mueble.html` |
| sala | Sofá Chesterfield | mueble | 105×124 | `sala/sofá.EDITABLE.mueble.html` |
| sala | Televisor | mueble | 119×140 | `sala/TV.Mueble.html` |
| sala | Ventana Acogedora | mueble · pared | 128×150 | `sala/Ventana.Fijo.html` |

La lista (`indice.json`) la rehace `node herramientas/objetos-codigo.mjs` (y la acción de GitHub «Objetos de la
casita», sola, cada vez que subes algo aquí).
