/**
 * TUS OBJETOS DE CÓDIGO (Fase 90) — arma `assets/objetos-codigo/indice.json` con los .html y .svg que dejaste en cada
 * carpeta de lugar (sala, cocina, bano…), para que la casita los use como objetos de verdad (un sitio de archivos no
 * sabe listar carpetas). También crea las carpetas de lugar (con su notita) y rehace el LÉEME.
 *
 *   node herramientas/objetos-codigo.mjs
 *
 * La acción de GitHub «Objetos de la casita» lo corre sola cada vez que subes algo a esa carpeta.
 * Cómo se leen los nombres (nombre.material.html, con .brilla, .pared, @alto): el mismo código que usa el juego, en
 * EditorDev/components/casita/catalogo/codigo-nombres.js.
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { CARPETAS, CODIGO, LEEME_CODIGO, armarCodigo, carpetaDe } from "../EditorDev/components/casita/catalogo/codigo-nombres.js";
import { LEEME_CARPETA } from "../EditorDev/components/casita/catalogo/propios-nombres.js";

const RAIZ = new URL("..", import.meta.url).pathname;
const DIR = join(RAIZ, "assets", "objetos-codigo");
const esDir = (p) => { try { return statSync(p).isDirectory(); } catch (e) { return false; } };

mkdirSync(DIR, { recursive: true });
// Cada carpeta de lugar, con su notita (para que exista en GitHub aunque esté vacía).
for (const c of Object.keys(CARPETAS)) {
  const d = join(DIR, c);
  mkdirSync(d, { recursive: true });
  const nota = join(d, "LÉEME.txt");
  const texto = `${LEEME_CARPETA[c] || ""}\n\n${LEEME_CODIGO}`;
  if (!existsSync(nota) || readFileSync(nota, "utf8") !== texto) writeFileSync(nota, texto);
}

const archivos = [];
for (const c of readdirSync(DIR)) {
  const dc = join(DIR, c);
  if (!esDir(dc) || !carpetaDe(c)) continue;
  for (const f of readdirSync(dc)) {
    const p = join(dc, f);
    // Sueltos en la carpeta, o cada objeto en su propia carpetita (con sus imágenes al lado).
    if (esDir(p)) {
      for (const g of readdirSync(p)) if (CODIGO.test(g) && !esDir(join(p, g))) archivos.push({ carpeta: c, archivo: g, ruta: `assets/objetos-codigo/${c}/${f}/${g}`, texto: readFileSync(join(p, g), "utf8") });
    } else if (CODIGO.test(f)) archivos.push({ carpeta: c, archivo: f, ruta: `assets/objetos-codigo/${c}/${f}`, texto: readFileSync(p, "utf8") });
  }
}
const objetos = armarCodigo(archivos);
const indice = JSON.stringify({ version: 1, objetos }, null, 1) + "\n";
const ri = join(DIR, "indice.json");
if (!existsSync(ri) || readFileSync(ri, "utf8") !== indice) writeFileSync(ri, indice);

// El LÉEME de la carpeta, con la lista de lo que hay.
const filas = objetos.map((o) => `| ${o.carpeta} | ${o.nombre} | ${o.material}${o.brillo ? " · brilla" : ""}${o.capa === "pared" ? " · pared" : ""} | ${o.ancho}×${o.alto} | \`${o.ruta.replace("assets/objetos-codigo/", "")}\` |`);
const leeme = `# Objetos de código de la casita

**Cualquier objeto hecho con código** (una página HTML5 completa o un dibujo SVG) que pongas en la carpeta de su lugar
sale solo en «Acomodar» de Nuestra casita, y se porta como los demás: se pone, se mueve, se voltea, se tira, se rompe
(si es de vidrio o decoración), se levanta, brilla y se ve en el cuarto en 3D.

## Cómo se llama el archivo

\`\`\`
${LEEME_CODIGO}\`\`\`

## Dónde va

Cada carpeta es un lugar de la casa (y una categoría de «Acomodar»):
${Object.keys(CARPETAS).map((c) => `- \`${c}/\` — ${LEEME_CARPETA[c] || ""}`).join("\n")}

## Qué puede hacer tu .html

- **Todo lo de una página**: CSS, animaciones, \`<canvas>\`, JavaScript, brillos. Corre **aislado** (en su propia cajita,
  sin acceso a la casita ni a tus datos), con el fondo transparente y del tamaño del objeto.
- **Ponlo todo en un solo archivo** (el CSS y el JS adentro). Si usas imágenes, déjalas junto al archivo (en una carpetita
  del objeto) con rutas relativas.
- **Se entera de lo que pasa** (opcional): la casita le pone a \`<html>\` estos atributos y le manda el evento \`casita\`:
  - \`data-on="si"\` / \`"no"\`: lo tocaron y quedó prendido o apagado (cada toque cambia).
  - \`data-noche="si"\`: es de noche en la casita.
  - \`data-toque\`: aparece un instante cada vez que lo tocan (para un brinquito o unas chispas).
  - \`addEventListener("casita", (e) => …)\` con \`e.detail\` = \`{ on, noche, toque }\`.
- **Su foto** (para la vista 3D y la miniatura de «Acomodar») se saca sola de lo que dibuja al cargar.
- **Sin \`<meta name="tamaño">\`** se dibuja en una pantalla grande (600×600) y la casita mide lo que de verdad dibuja
  (su caja) para que quepa en el objeto, parado en su base, con el ancho de su forma. Así sirve un HTML hecho para verse
  solo en el navegador.

## Objetos de juego (con su control, como \`window.TV\`)

Si tu archivo trae un objeto global con sus botones —\`hideUI\`, \`setSmooth\`, \`on\`, \`off\`, \`toggle\`, \`isOn\`,
\`setRotation\`… (al menos tres), como \`window.TV\`, o \`window.OBJETO\`— la casita lo usa sola:

- **Arranca como \`?game=1\`**: llama \`hideUI()\` y \`setSmooth(false)\` (adentro de la casita no hay dirección con
  parámetros; también puedes revisar \`window.CASITA\`, que ahí siempre existe).
- **Tocarlo lo prende o lo apaga** con \`on()\` / \`off()\` (o \`toggle()\`), y se guarda como los demás objetos.
- **Girarlo en «Acomodar» lo gira de verdad** con \`setRotation(0 | 90 | 180 | 270)\` (con una vuelta suave).
- Lo demás (\`setPosition\`, \`setScale\`, \`setRotation3D\`, \`el\`, \`wrap\`…) queda para tu propio código.

## Lo que hay ahora

${filas.length ? "| Lugar | Nombre | Material | Tamaño | Archivo |\n| --- | --- | --- | --- | --- |\n" + filas.join("\n") : "Todavía nada: deja tu primer archivo en una carpeta."}

La lista (\`indice.json\`) la rehace \`node herramientas/objetos-codigo.mjs\` (y la acción de GitHub «Objetos de la
casita», sola, cada vez que subes algo aquí).
`;
const rl = join(DIR, "LÉEME.md");
if (!existsSync(rl) || readFileSync(rl, "utf8") !== leeme) writeFileSync(rl, leeme);
console.log(`${objetos.length} objeto${objetos.length === 1 ? "" : "s"} de código en assets/objetos-codigo/indice.json`);
