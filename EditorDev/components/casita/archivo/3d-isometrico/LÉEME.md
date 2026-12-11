# El 3D isométrico (archivado en la Fase 94)

Aquí está guardado, tal como quedó en la Fase 93, el modo 3D que se abría en diagonal (a 45 grados) y se podía girar
libremente con el dedo (de 22.5 en 22.5 grados). **El juego ya no lo usa**: ahora la casita usa el 3D de cuatro
direcciones (`../../vista3d.js`), que siempre mira de frente, como la casita de siempre, y sólo cambia de pared.

Se guardó para retomarlo en una actualización futura (por ejemplo, cuando los objetos de código tengan sus vistas en
diagonal).

## Cómo volver a usarlo

En `EditorDev/components/casita/index.js`, cambia la línea

```js
import { Vista3D } from "./vista3d.js";
```

por

```js
import { Vista3D } from "./archivo/3d-isometrico/vista3d.js";
```

Sus `import` ya apuntan a los archivos de la casita desde esta carpeta, así que no hay que mover nada más. Tiene la
misma forma (`abrir`, `cerrar`, `girarPaso`, `puede`, `destruir`, `abierta`, `sucio`) que el 3D de ahora.

Ojo: este archivo no recibe las mejoras que se le hagan al 3D nuevo después de la Fase 94.
