# Respaldo de los monitos originales (Fase 109)

Aquí está guardado, tal cual, el monito de siempre antes de que llegaran el muñeco y la muñeca nuevos:

| Archivo | Qué es |
| --- | --- |
| `monito.js` | El dibujo del monito (peinados, ropa, ojitos, accesorios, colores). |
| `cuerpo.js` | El cuerpo en la rejilla fina (anatomía, volumen, pliegues, pelo y las tres vistas). |
| `monito3d.js` | El monito de bulto (sentado, acostado, en la tina, en el columpio). |
| `originales.png` | Cómo se ven: ella, él y el neutral, de frente, de lado y de espaldas. |

Son una copia de `components/casita/` en el commit `b38ab75` (Fase 108). El juego **no** usa esta carpeta: usa
los de `components/casita/`, que siguen siendo el estilo «Clásico» y nunca se borran. El muñeco y la muñeca nuevos
son otro estilo que se elige en el Vestidor (Estilo → Clásico, Muñeca o Muñeco); tu ropa, colores y peinado del
clásico se quedan guardados aunque cambies de estilo.

## Si algún día quieres regresar a estos archivos exactos

Copia los tres `.js` de esta carpeta a `EditorDev/components/casita/` (reemplazando los de ahí). O con git:

```
git checkout b38ab75 -- EditorDev/components/casita/monito.js EditorDev/components/casita/cuerpo.js EditorDev/components/casita/monito3d.js
```

(Solos, en esta carpeta, no funcionan: necesitan a sus vecinos de `components/casita/`, como `girar.js`.)
