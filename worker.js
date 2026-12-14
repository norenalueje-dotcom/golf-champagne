// Golf Champagne · Avisos al móvil (Web Push).
// La web sigue siendo la carpeta de archivos; este pequeño programa solo atiende /api/…:
//   GET  /api/push-key  → la clave pública de avisos (la privada está en el secreto PUSH_KEY de Cloudflare)
//   POST /api/notify    → manda un aviso a los móviles de unos jugadores (hace falta el PIN del grupo)
//   POST /api/test      → manda un aviso de prueba solo al móvil que lo pide
// El cifrado sigue el estándar Web Push (RFC 8291 y RFC 8292) con las funciones criptográficas del navegador.

const SB_URL = 'https://sowwqbnvxnrhxppfyfpi.supabase.co';
const SB_KEY = 'sb_publishable_xRmc6P8pQwjhr453Tzlb-w_ot0CT3v6';
const SITE = 'https://golf-champagne.norena-lueje.workers.dev';

const te = new TextEncoder();
const b64u = {
  enc(u8) { let s = ''; for (const b of u8) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  dec(s) { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); const b = atob(s + '='.repeat((4 - s.length % 4) % 4)); return Uint8Array.from(b, c => c.charCodeAt(0)); }
};
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

async function hmac(key, data) {
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, data));
}
// HKDF de un solo bloque (todas las longitudes aquí son ≤ 32)
async function hkdf(salt, ikm, info, len) { return (await hmac(await hmac(salt, ikm), cat(info, new Uint8Array([1])))).slice(0, len); }

// Clave de avisos guardada como «GC1.x.y.d» (base64url). La pública es 0x04‖x‖y.
async function loadKey(env) {
  const raw = String(env.PUSH_KEY || '').trim().split('.');
  if (raw.length !== 4 || raw[0] !== 'GC1') return null;
  const [, x, y, d] = raw;
  const priv = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x, y, d, ext: true }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  return { priv, pub: b64u.enc(cat(new Uint8Array([4]), b64u.dec(x), b64u.dec(y))) };
}

async function vapidJWT(endpoint, K) {
  const head = b64u.enc(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const body = b64u.enc(te.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SITE })));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, K.priv, te.encode(head + '.' + body)));
  return head + '.' + body + '.' + b64u.enc(sig);
}

// Cifrado aes128gcm del contenido para la suscripción del móvil
async function encrypt(sub, text) {
  const ua = b64u.dec(sub.keys.p256dh), auth = b64u.dec(sub.keys.auth);
  const eph = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, eph.privateKey, 256));
  const ikm = await hkdf(auth, shared, cat(te.encode('WebPush: info\0'), ua, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(te.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([65]), asPub, ct);
}

const validSub = s => s && typeof s.endpoint === 'string' && /^https:\/\//.test(s.endpoint) && s.endpoint.length < 1000 && s.keys && typeof s.keys.p256dh === 'string' && typeof s.keys.auth === 'string';

async function sendPush(sub, msg, K) {
  const body = await encrypt(sub, JSON.stringify(msg));
  const r = await fetch(sub.endpoint, {
    method: 'POST',
    headers: { 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '21600', urgency: 'high', authorization: `vapid t=${await vapidJWT(sub.endpoint, K)}, k=${K.pub}` },
    body
  });
  return r.status;
}

async function rpc(fn, args) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: SB_KEY, 'content-type': 'application/json' }, body: JSON.stringify(args) });
  const t = await r.text();
  if (!r.ok) { const e = new Error(t); e.status = r.status; throw e; }
  return t ? JSON.parse(t) : null;
}

const clip = (s, n) => String(s == null ? '' : s).slice(0, n);

async function api(req, env, path) {
  if (path === '/api/push-key') {
    const K = await loadKey(env);
    return K ? json({ key: K.pub }) : json({ error: 'Falta la clave de avisos (secreto PUSH_KEY en Cloudflare).' }, 503);
  }
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  const K = await loadKey(env);
  if (!K) return json({ error: 'Falta la clave de avisos (secreto PUSH_KEY en Cloudflare).' }, 503);
  let b; try { b = await req.json(); } catch (e) { return json({ error: 'Petición no válida' }, 400); }

  if (path === '/api/test') {
    if (!validSub(b.sub)) return json({ error: 'Suscripción no válida' }, 400);
    const st = await sendPush(b.sub, { title: '🔔 Golf Champagne', body: 'Así te llegarán los avisos cuando te jueguen una carta.', tag: 'prueba' }, K);
    return json({ status: st }, st < 300 ? 200 : 502);
  }

  if (path === '/api/notify') {
    const to = Array.isArray(b.to) ? [...new Set(b.to.map(String))].slice(0, 8) : [];
    if (!to.length || typeof b.pin !== 'string') return json({ error: 'Petición no válida' }, 400);
    const msg = { title: clip(b.title, 80) || 'Golf Champagne', body: clip(b.body, 300), tag: clip(b.tag, 60) || undefined };
    let sent = 0, gone = 0, failed = 0;
    for (const jid of to) {
      let subs;
      try { subs = await rpc('champ_push_list', { p_pin: b.pin, p_jid: jid }); }
      catch (e) { return json({ error: 'PIN incorrecto o base de datos no disponible' }, e.status === 400 || e.status === 401 || e.status === 403 ? 403 : 502); }
      for (const sub of subs || []) {
        if (!validSub(sub)) continue;
        try {
          const st = await sendPush(sub, msg, K);
          if (st === 404 || st === 410) { gone++; await rpc('champ_push_del', { p_endpoint: sub.endpoint }).catch(() => {}); }
          else if (st < 300) sent++; else failed++;
        } catch (e) { failed++; }
      }
    }
    return json({ sent, gone, failed });
  }
  return json({ error: 'No existe' }, 404);
}

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (path.startsWith('/api/')) {
      try { return await api(req, env, path); } catch (e) { return json({ error: 'Error interno' }, 500); }
    }
    return env.ASSETS.fetch(req);
  }
};
