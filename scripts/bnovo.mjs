import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const schema = read('cms/content.schema.json');
const booking = schema.properties.booking.properties;
const fields = booking.bnovo.properties;
const cabins = read('src/data/site-content.json').cabins.map(({ id }) => id);

// Only these public validation rules are shared with the browser.
export const rules = {
  origins: fields.bookingBaseUrl.enum.filter(Boolean),
  uid: fields.uid.pattern,
  room: schema.$defs.cabin.properties.bnovoRoomId.pattern,
  languages: fields.lang.enum,
};

function requireValid(condition) {
  if (!condition) throw new Error('Invalid Bnovo settings. Check the published CMS configuration.');
}

// Reconstruct from allowed keys. Never serialize a whole snapshot into the build or CI.
export function validateConfig(config) {
  const { bnovo, rooms, limits } = config ?? {};
  requireValid(bnovo?.enabled === true && typeof bnovo.openInNewTab === 'boolean');
  const { bookingBaseUrl, uid, lang, openInNewTab } = bnovo;
  requireValid(rules.origins.includes(bookingBaseUrl) && rules.languages.includes(lang));
  requireValid(typeof uid === 'string' && uid && new RegExp(rules.uid).test(uid));
  const roomIds = {};
  for (const id of cabins) {
    const value = rooms?.[id];
    requireValid(typeof value === 'string' && value && new RegExp(rules.room).test(value));
    roomIds[id] = value;
  }
  requireValid(new Set(Object.values(roomIds)).size === cabins.length);
  const guests = {};
  for (const [key, { minimum, maximum }] of Object.entries(booking.limits.properties)) {
    const n = limits?.[key];
    requireValid(Number.isInteger(n) && n >= minimum && n <= maximum);
    guests[key] = n;
  }
  requireValid(guests.minAdults <= guests.defaultAdults && guests.defaultAdults <= guests.maxAdults &&
    guests.maxAdults <= guests.maxTotalGuests && guests.minAdults + guests.maxChildren <= guests.maxTotalGuests);
  return { bnovo: { enabled: true, bookingBaseUrl, uid, lang, openInNewTab }, rooms: roomIds, limits: guests };
}

export function publishedConfig(storage = process.env.TOTEM_STORAGE || '.local/storage') {
  const pointer = join(storage, 'current.json');
  if (!existsSync(pointer)) return null;
  const { release } = read(pointer);
  requireValid(typeof release === 'string' && /^[1-9][0-9]*-[a-f0-9]{12}$/.test(release));
  const snapshot = read(join(storage, 'releases', release, 'published.json'));
  if (snapshot.booking.bnovo.enabled === false) return null;
  return validateConfig({
    ...snapshot.booking,
    rooms: Object.fromEntries(cabins.map((id) => [id, snapshot.cabins[id].bnovoRoomId])),
  });
}

export function demoConfig() {
  // An empty Actions secret must stop deployment, never silently disable booking.
  if (process.env.TOTEM_BNOVO_JSON === undefined) return publishedConfig();
  let config;
  try {
    config = JSON.parse(process.env.TOTEM_BNOVO_JSON);
  } catch {
    throw new Error('Missing or malformed TOTEM_BNOVO_JSON');
  }
  return validateConfig(config);
}
