/**
 * La entrada de M.YNTHN en Cloudflare. Lo que es página sale directo del repositorio (sin pasar por aquí);
 * el servidor (/api, fotos y audios de /m, detallitos en /d, publicaciones en /p y servidor.json) va al
 * Durable Object «librito», que guarda todo. El panel del administrador vive en /panel/.
 */
import { Base } from "./base.js";

export { Base };

const CSP_PANEL = "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; frame-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";

async function activo(env, url, ruta) {
  let r = await env.ASSETS.fetch(new URL(ruta, url));
  for (let i = 0; i < 3 && r.status >= 300 && r.status < 400 && r.headers.get("Location"); i++) r = await env.ASSETS.fetch(new URL(r.headers.get("Location"), url));
  return r;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname;
    if (p === "/panel") return Response.redirect(new URL("/panel/", url), 301);
    if (p.startsWith("/panel/")) {
      const nombre = p.slice(7) || "index.html";
      if (!/^[a-z0-9-]+\.(html|css|js|svg)$/.test(nombre) || req.method !== "GET" && req.method !== "HEAD") return new Response("No existe.", { status: 404 });
      const r = await activo(env, url, "/servidor/panel/" + (nombre === "index.html" ? "" : nombre.replace(/\.html$/, "")));
      if (!r.ok) return new Response("No existe.", { status: 404 });
      const h = new Headers(r.headers);
      h.set("Content-Security-Policy", CSP_PANEL);
      h.set("X-Frame-Options", "DENY");
      h.set("Referrer-Policy", "no-referrer");
      h.set("Cache-Control", "no-cache");
      return new Response(r.body, { status: 200, headers: h });
    }
    if (p === "/servidor.json" || p.startsWith("/api/") || p.startsWith("/m/") || p.startsWith("/d/") || p.startsWith("/p/")) {
      return env.BASE.get(env.BASE.idFromName("librito")).fetch(req);
    }
    return env.ASSETS.fetch(req);
  },
};
