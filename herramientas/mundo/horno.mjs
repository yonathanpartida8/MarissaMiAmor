/** Abre el horno en un Chromium sin ventana. `raices`: { prefijo: carpeta } que puede leer la página. */
import { createRequire } from "node:module"; import http from "node:http"; import { readFile } from "node:fs/promises"; import path from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = path.dirname(fileURLToPath(import.meta.url)), req = createRequire(import.meta.url);
export async function horno(raices = {}, pagina = "horno.html", vista = { width: 800, height: 600 }) {
  const { chromium } = req("playwright"), R = { nm: path.join(AQUI, "node_modules"), "": AQUI, ...raices };
  const sv = http.createServer(async (q, s) => { const u = decodeURIComponent(q.url.split("?")[0]).slice(1), k = Object.keys(R).filter(Boolean).find((p) => u.startsWith(p + "/")), f = path.normalize(k ? path.join(R[k], u.slice(k.length + 1)) : path.join(AQUI, u)); try { if (![...Object.values(R)].some((d) => f.startsWith(d))) throw 0; const d = await readFile(f); s.writeHead(200, { "content-type": /\.m?js$/.test(f) ? "text/javascript" : f.endsWith(".html") ? "text/html" : "application/octet-stream" }); s.end(d); } catch (e) { s.writeHead(404); s.end(); } });
  await new Promise((r) => sv.listen(0, "127.0.0.1", r));
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: vista });
  p.on("pageerror", (e) => console.log("ERR", e.message)); p.on("console", (m) => m.type() === "error" && console.log("  ", m.text().slice(0, 300)));
  await p.goto(`http://127.0.0.1:${sv.address().port}/${pagina}`); await p.waitForFunction("window.listo", null, { timeout: 30000 });
  return { p, hornea: async (o) => { const x = await p.evaluate((o) => window.hornea(o), o); return { ...x, png: Buffer.from(x.url.split(",")[1], "base64") }; }, nombres: (u) => p.evaluate((u) => window.nombres(u), u), cierra: async () => { await b.close(); sv.close(); } };
}
