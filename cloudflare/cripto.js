/**
 * Contraseñas, la caja de secretos de Termux y las notificaciones (Web Push con VAPID), con WebCrypto.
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

/** ¿Es esa la contraseña? (las de Termux venían con scrypt; las nuevas, con PBKDF2) → [ok, ¿conviene rehacerla?] */
export async function verificar(contrasena, guardado) {
  try {
    const p = String(guardado || "").split("$");
    const pass = enc.encode(contrasena);
    if (p[0] === "scrypt") {
      const [n, r, q] = [+p[1], +p[2], +p[3]], sal = deb64(p[4]), h = deb64(p[5]);
      if (!(n > 1 && n <= 1 << 16 && (n & (n - 1)) === 0 && r >= 1 && r <= 16 && q >= 1 && q <= 4)) return [false, false];
      return [igual(await scrypt(pass, sal, n, r, q, h.length), h), true];
    }
    if (p[0] === "pbkdf2") {
      const it = +p[1], sal = deb64(p[2]), h = deb64(p[3]);
      if (!(it >= 1 && it <= 2000000)) return [false, false];
      return [igual(await pbkdf2(pass, sal, it, h.length * 8), h), it !== ITER];
    }
  } catch (e) { /* formato raro: no */ }
  return [false, false];
}

// ── scrypt (RFC 7914) en JavaScript, para las contraseñas que llegan de Termux (se rehacen al entrar) ──
function salsa(B) {
  let x0 = B[0], x1 = B[1], x2 = B[2], x3 = B[3], x4 = B[4], x5 = B[5], x6 = B[6], x7 = B[7],
    x8 = B[8], x9 = B[9], x10 = B[10], x11 = B[11], x12 = B[12], x13 = B[13], x14 = B[14], x15 = B[15], u;
  for (let i = 0; i < 8; i += 2) {
    u = x0 + x12; x4 ^= (u << 7) | (u >>> 25); u = x4 + x0; x8 ^= (u << 9) | (u >>> 23);
    u = x8 + x4; x12 ^= (u << 13) | (u >>> 19); u = x12 + x8; x0 ^= (u << 18) | (u >>> 14);
    u = x5 + x1; x9 ^= (u << 7) | (u >>> 25); u = x9 + x5; x13 ^= (u << 9) | (u >>> 23);
    u = x13 + x9; x1 ^= (u << 13) | (u >>> 19); u = x1 + x13; x5 ^= (u << 18) | (u >>> 14);
    u = x10 + x6; x14 ^= (u << 7) | (u >>> 25); u = x14 + x10; x2 ^= (u << 9) | (u >>> 23);
    u = x2 + x14; x6 ^= (u << 13) | (u >>> 19); u = x6 + x2; x10 ^= (u << 18) | (u >>> 14);
    u = x15 + x11; x3 ^= (u << 7) | (u >>> 25); u = x3 + x15; x7 ^= (u << 9) | (u >>> 23);
    u = x7 + x3; x11 ^= (u << 13) | (u >>> 19); u = x11 + x7; x15 ^= (u << 18) | (u >>> 14);
    u = x0 + x3; x1 ^= (u << 7) | (u >>> 25); u = x1 + x0; x2 ^= (u << 9) | (u >>> 23);
    u = x2 + x1; x3 ^= (u << 13) | (u >>> 19); u = x3 + x2; x0 ^= (u << 18) | (u >>> 14);
    u = x5 + x4; x6 ^= (u << 7) | (u >>> 25); u = x6 + x5; x7 ^= (u << 9) | (u >>> 23);
    u = x7 + x6; x4 ^= (u << 13) | (u >>> 19); u = x4 + x7; x5 ^= (u << 18) | (u >>> 14);
    u = x10 + x9; x11 ^= (u << 7) | (u >>> 25); u = x11 + x10; x8 ^= (u << 9) | (u >>> 23);
    u = x8 + x11; x9 ^= (u << 13) | (u >>> 19); u = x9 + x8; x10 ^= (u << 18) | (u >>> 14);
    u = x15 + x14; x12 ^= (u << 7) | (u >>> 25); u = x12 + x15; x13 ^= (u << 9) | (u >>> 23);
    u = x13 + x12; x14 ^= (u << 13) | (u >>> 19); u = x14 + x13; x15 ^= (u << 18) | (u >>> 14);
  }
  B[0] += x0; B[1] += x1; B[2] += x2; B[3] += x3; B[4] += x4; B[5] += x5; B[6] += x6; B[7] += x7;
  B[8] += x8; B[9] += x9; B[10] += x10; B[11] += x11; B[12] += x12; B[13] += x13; B[14] += x14; B[15] += x15;
}

function mezcla(B, Y, r, X) {
  X.set(B.subarray((2 * r - 1) * 16, 2 * r * 16));
  for (let i = 0; i < 2 * r; i++) {
    for (let k = 0; k < 16; k++) X[k] ^= B[i * 16 + k];
    salsa(X);
    Y.set(X, i * 16);
  }
  for (let i = 0; i < r; i++) {
    B.set(Y.subarray(2 * i * 16, 2 * i * 16 + 16), i * 16);
    B.set(Y.subarray((2 * i + 1) * 16, (2 * i + 1) * 16 + 16), (r + i) * 16);
  }
}

async function scrypt(pass, sal, N, r, p, dk) {
  const B8 = await pbkdf2(pass, sal, 1, p * 128 * r * 8);
  const w = 32 * r, B = new Int32Array(p * w);
  const dv = new DataView(B8.buffer);
  for (let i = 0; i < B.length; i++) B[i] = dv.getInt32(i * 4, true);
  const V = new Int32Array(w * N), Y = new Int32Array(w), X = new Int32Array(16);
  for (let q = 0; q < p; q++) {
    const Bq = B.subarray(q * w, (q + 1) * w);
    for (let i = 0; i < N; i++) { V.set(Bq, i * w); mezcla(Bq, Y, r, X); }
    for (let i = 0; i < N; i++) {
      const j = Bq[(2 * r - 1) * 16] & (N - 1);
      for (let k = 0; k < w; k++) Bq[k] ^= V[j * w + k];
      mezcla(Bq, Y, r, X);
    }
  }
  for (let i = 0; i < B.length; i++) dv.setInt32(i * 4, B[i], true);
  return pbkdf2(pass, B8, 1, dk * 8);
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

/** La caja de secretos de servidor.py (secretos.bin, cifrada con llave.bin): para traerse la llave VAPID. */
export async function abrirCaja(llave, datos) {
  if (!llave || llave.length < 32 || !datos || datos.length < 52) return null;
  const magia = datos.subarray(0, 4), nonce = datos.subarray(4, 20), sello = datos.subarray(20, 52), ct = datos.subarray(52);
  if (new TextDecoder().decode(magia) !== "LBR1") return null;
  const sub = (p) => hmac(llave, enc.encode("librito:" + p));
  if (!igual(await hmac(await sub("sellar"), junta(magia, nonce, ct)), sello)) return null;
  const k = await sub("cifrar"), out = new Uint8Array(ct.length);
  for (let i = 0, o = 0; o < ct.length; i++) {
    const n8 = new Uint8Array(8);
    new DataView(n8.buffer).setBigUint64(0, BigInt(i));
    const bloque = await hmac(k, junta(nonce, n8));
    for (let j = 0; j < 32 && o < ct.length; j++, o++) out[o] = ct[o] ^ bloque[j];
  }
  try { return JSON.parse(new TextDecoder().decode(out)); } catch (e) { return null; }
}

// ── P-256 (sólo para sacar la llave pública de la VAPID de Termux) ──
const P = 0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFFn;
const GX = 0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296n;
const GY = 0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5n;
const md = (a) => ((a % P) + P) % P;
function inv(a) {
  let [t, nt, r, nr] = [0n, 1n, P, md(a)];
  while (nr) { const q = r / nr; [t, nt] = [nt, t - q * nt]; [r, nr] = [nr, r - q * nr]; }
  return md(t);
}
function suma(p1, p2) {
  if (!p1) return p2;
  if (!p2) return p1;
  if (p1[0] === p2[0]) {
    if (md(p1[1] + p2[1]) === 0n) return null;
    const l = md(3n * (p1[0] * p1[0] - 1n) * inv(2n * p1[1]));
    const x = md(l * l - 2n * p1[0]);
    return [x, md(l * (p1[0] - x) - p1[1])];
  }
  const l = md((p2[1] - p1[1]) * inv(p2[0] - p1[0]));
  const x = md(l * l - p1[0] - p2[0]);
  return [x, md(l * (p1[0] - x) - p1[1])];
}
function por(k) {
  let r = null, q = [GX, GY];
  while (k > 0n) { if (k & 1n) r = suma(r, q); q = suma(q, q); k >>= 1n; }
  return r;
}
const a32 = (n) => { const h = n.toString(16).padStart(64, "0"), b = new Uint8Array(32); for (let i = 0; i < 32; i++) b[i] = parseInt(h.substr(i * 2, 2), 16); return b; };

/** La llave VAPID como JWK (de la escalar en hexadecimal que guardaba servidor.py). */
export function jwkDeEscalar(hexD) {
  const d = BigInt("0x" + hexD), [x, y] = por(d);
  return { kty: "EC", crv: "P-256", d: b64u(a32(d)), x: b64u(a32(x)), y: b64u(a32(y)), ext: true };
}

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
