// Client-side vault for the private climbing gallery.
//
// Everything under /climbing-vault/ is AES-256-GCM ciphertext. The key is
// derived from the password with PBKDF2, so nothing in the repo or on the
// server is viewable without it. See scripts/build-climbing-vault.mjs.

const BASE = '/climbing-vault';
const SESSION_KEY = 'climbing-vault-key';

const toBytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
const toB64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));

async function importKey(raw) {
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
}

async function decrypt(key, buffer) {
  const data = new Uint8Array(buffer);
  return crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: data.subarray(0, 12) },
    key,
    data.subarray(12)
  );
}

async function fetchBytes(name) {
  const response = await fetch(`${BASE}/${name}`);
  if (!response.ok) throw new Error(`Could not load ${name}`);
  return response.arrayBuffer();
}

async function loadIndex(key) {
  const plain = await decrypt(key, await fetchBytes('index.bin'));
  return JSON.parse(new TextDecoder().decode(plain));
}

/** Derive the key from a password. Resolves to { key, index } or throws if wrong. */
export async function unlock(password) {
  const meta = await (await fetch(`${BASE}/meta.json`)).json();
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password.trim()),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const raw = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: toBytes(meta.salt),
      iterations: meta.iterations,
    },
    material,
    256
  );
  const key = await importKey(raw);
  const index = await loadIndex(key); // throws when the password is wrong
  try {
    sessionStorage.setItem(SESSION_KEY, toB64(raw));
  } catch {
    // Storage unavailable: the gallery still works until the tab is reloaded.
  }
  return { key, index };
}

/** Re-open the vault after a reload in the same tab, if it was unlocked. */
export async function resume() {
  let stored = null;
  try {
    stored = sessionStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
  if (!stored) return null;
  try {
    const key = await importKey(toBytes(stored));
    return { key, index: await loadIndex(key) };
  } catch {
    lock();
    return null;
  }
}

export function lock() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // nothing to clear
  }
}

const cache = new Map();

/** Decrypt one image and return an object URL for it (cached per page load). */
export function imageUrl(key, name) {
  if (!cache.has(name)) {
    cache.set(
      name,
      fetchBytes(`${name}.bin`)
        .then((buffer) => decrypt(key, buffer))
        .then((plain) => URL.createObjectURL(new Blob([plain], { type: 'image/jpeg' })))
        .catch((error) => {
          cache.delete(name);
          throw error;
        })
    );
  }
  return cache.get(name);
}

export function clearImages() {
  cache.forEach((pending) => pending.then(URL.revokeObjectURL).catch(() => {}));
  cache.clear();
}
