// A tab holds the decryption key across the login redirect. Persist only the
// changed fields, never cookies, tokens, credentials or selected local files.
const prefix = 'totem:form:v1:';
const slot = prefix + location.pathname;
const lifetime = 60 * 60 * 1000;

function encode(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}

const decode = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
const key = (bytes) => crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt']);

function prune() {
  try {
    for (const name of Object.keys(localStorage)) {
      if (!name.startsWith(prefix)) continue;
      const expires = Number(name.slice(prefix.length).split(':')[0]);
      if (!expires || expires <= Date.now()) localStorage.removeItem(name);
    }
  } catch {
    // Browsers may disable persistent storage entirely.
  }
}

export function forget() {
  try {
    const saved = sessionStorage.getItem(slot);
    sessionStorage.removeItem(slot);
    if (!saved) return;
    const { name } = JSON.parse(saved);
    if (name.startsWith(prefix)) localStorage.removeItem(name);
  } catch {
    // Without a tab key the remaining ciphertext cannot be restored.
  }
}

export async function keep(data) {
  const secret = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const expires = Date.now() + lifetime;
  const name = prefix + expires + ':' + crypto.randomUUID();
  const content = new TextEncoder().encode(JSON.stringify({ expires, data }));
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(secret), content);
  const record = JSON.stringify({ name, secret: encode(secret), iv: encode(iv) });
  forget();
  localStorage.setItem(name, encode(new Uint8Array(encrypted)));
  try {
    sessionStorage.setItem(slot, record);
  } catch (error) {
    localStorage.removeItem(name);
    throw error;
  }
}

export async function recover() {
  prune();
  let saved;
  try {
    saved = sessionStorage.getItem(slot);
  } catch {
    return null;
  }
  if (!saved) return null;
  try {
    const { name, secret, iv } = JSON.parse(saved);
    if (!name.startsWith(prefix)) throw Error();
    const raw = decode(localStorage.getItem(name));
    const content = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: decode(iv) }, await key(decode(secret)), raw);
    const { expires, data } = JSON.parse(new TextDecoder().decode(content));
    if (expires > Date.now()) return data;
  } catch {
    // Expired, damaged or from another tab.
  }
  forget();
  throw Error('Срок хранения локальной копии истёк или она недоступна.');
}
