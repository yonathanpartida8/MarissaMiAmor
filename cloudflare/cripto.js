/**
 * Contraseñas y las notificaciones (Web Push con VAPID), con WebCrypto.
 */
import { b64, deb64, b64u, deb64u, enc, azar } from "./util.js";

const sutil = crypto.subtle;
// PBKDF2-SHA256 nativo. (El plan gratuito de Cloudflare mide el tiempo de CPU: así entrar no se pasa del tope.)
const ITER = 100000;

async function pbkdf2(pass, sal, iter, bits) {
  const k = await sutil.importKey("raw", pass, "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await sutil.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: sal, iterations: iter }, k, bits));
}

export async function hashear(contrasena) {
  const sal = azar(16);
  const h = await pbkdf2(enc.encode(contrasena), sal, ITER, 256);
  return `pbkdf2$${ITER}$${b64(sal)}$${b64(h)}`;
}

function igual(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
}

/** ¿Es esa la contraseña? → [ok, ¿conviene rehacerla (con otras vueltas)?] */
export async function verificar(contrasena, guardado) {
  try {
    const p = String(guardado || "").split("$");
    const pass = enc.encode(contrasena);
    if (p[0] === "pbkdf2") {
      const it = +p[1], sal = deb64(p[2]), h = deb64(p[3]);
      if (!(it >= 1 && it <= 2000000)) return [false, false];
      return [igual(await pbkdf2(pass, sal, it, h.length * 8), h), it !== ITER];
    }
  } catch (e) { /* formato raro: no */ }
  return [false, false];
}

// ── HMAC-SHA256 ──
export async function hmac(clave, datos) {
  const k = await sutil.importKey("raw", clave, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await sutil.sign("HMAC", k, datos));
}
const junta = (...ps) => {
  const n = ps.reduce((a, b) => a + b.length, 0), out = new Uint8Array(n);
  let o = 0;
  for (const p of ps) { out.set(p, o); o += p.length; }
  return out;
};

export async function vapidNueva() {
  const k = await sutil.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]);
  return sutil.exportKey("jwk", k.privateKey);
}

export function vapidPublica(jwk) {
  return b64u(junta(new Uint8Array([4]), deb64u(jwk.x), deb64u(jwk.y)));
}

const jwts = new Map();
async function firmaVapid(jwk, aud, sub) {
  const ya = jwts.get(aud + "|" + sub);
  const t = Math.floor(Date.now() / 1000);
  if (ya && ya[1] > t + 3600) return ya[0];
  const exp = t + 12 * 3600;
  const cab = b64u(enc.encode('{"typ":"JWT","alg":"ES256"}'));
  const cuerpo = b64u(enc.encode(JSON.stringify({ aud, exp, sub })));
  const k = await sutil.importKey("jwk", { kty: "EC", crv: "P-256", d: jwk.d, x: jwk.x, y: jwk.y }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const firma = new Uint8Array(await sutil.sign({ name: "ECDSA", hash: "SHA-256" }, k, enc.encode(cab + "." + cuerpo)));
  const jwt = cab + "." + cuerpo + "." + b64u(firma);
  jwts.set(aud + "|" + sub, [jwt, exp]);
  return jwt;
}

/** ¿Es una llave pública P-256 de verdad? (para aceptar una suscripción) */
export async function llaveOk(p256dh) {
  try {
    const b = deb64u(p256dh);
    if (b.length !== 65 || b[0] !== 4) return false;
    await sutil.importKey("raw", b, { name: "ECDH", namedCurve: "P-256" }, false, []);
    return true;
  } catch (e) { return false; }
}

/** El aviso cifrado sólo para ese aparato (RFC 8291, «aes128gcm»). */
async function cifrarAviso(p256dh, auth, datos) {
  const ua = deb64u(p256dh), secreto = deb64u(auth);
  const suya = await sutil.importKey("raw", ua, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const mia = await sutil.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const pub = new Uint8Array(await sutil.exportKey("raw", mia.publicKey));
  const ecdh = new Uint8Array(await sutil.deriveBits({ name: "ECDH", public: suya }, mia.privateKey, 256));
  const sal = azar(16);
  const ikm = await hmac(await hmac(secreto, ecdh), junta(enc.encode("WebPush: info\0"), ua, pub, new Uint8Array([1])));
  const prk = await hmac(sal, ikm);
  const cek = (await hmac(prk, enc.encode("Content-Encoding: aes128gcm\0\x01"))).slice(0, 16);
  const nonce = (await hmac(prk, enc.encode("Content-Encoding: nonce\0\x01"))).slice(0, 12);
  const k = await sutil.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await sutil.encrypt({ name: "AES-GCM", iv: nonce }, k, junta(datos, new Uint8Array([2]))));
  const cab = new Uint8Array(21);
  cab.set(sal);
  new DataView(cab.buffer).setUint32(16, 4096);
  cab[20] = 65;
  return junta(cab, pub, ct);
}

/** Un aviso a un aparato. Devuelve el código del servicio (201 = va en camino; 404/410 = ya no existe). */
export async function mandarPush(jwk, sub, carga) {
  try {
    const u = new URL(sub.endpoint);
    const origen = sub.origen || "";
    const jwt = await firmaVapid(jwk, u.origin, origen.startsWith("https://") ? origen : "mailto:avisos@m-ynthn.invalid");
    const cuerpo = await cifrarAviso(sub.p256dh, sub.auth, enc.encode(JSON.stringify(carga)));
    const r = await fetch(sub.endpoint, {
      method: "POST", body: cuerpo, headers: {
        TTL: "86400", Urgency: "high", Topic: (String(carga.tag || "librito").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32) || "librito"),
        "Content-Type": "application/octet-stream", "Content-Encoding": "aes128gcm",
        Authorization: `vapid t=${jwt}, k=${vapidPublica(jwk)}`,
      },
    });
    return r.status;
  } catch (e) { return 0; }
}
