/** (Fase 133) EL OBRERO: dibuja las hojas de pixeles de los animalitos en otro hilo, para que el juego no se trabe ni tantito. */
import { ESPECIES, BICHOS, MATAS } from "./especies.js";
import { hoja } from "./esculpe.js";
self.onmessage = (e) => { const k = e.data, E = k === "matas" ? MATAS : ESPECIES[k] || BICHOS[k]; try { const g = hoja(E); let r; do r = g.next(); while (!r.done); const { D, W, H, C } = r.value; self.postMessage({ k, D, W, H, C }, [D.buffer, C.buffer]); } catch (x) { self.postMessage({ k, mal: String(x) }); } };
