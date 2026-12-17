import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { demoConfig, rules, validateConfig } from '../../scripts/bnovo.mjs';

const seed = JSON.parse(readFileSync('src/data/site-content.json', 'utf8'));
const fixture = {
  bnovo: { ...seed.booking.bnovo, enabled: true, bookingBaseUrl: rules.origins[0], uid: '12345678-1234-4321-8123-123456789abc' },
  rooms: Object.fromEntries(seed.cabins.map(({ id }, index) => [id, String(501 + index)])),
  limits: seed.booking.limits,
};

test('only approved Bnovo settings leave the CMS', () => {
  assert.equal(seed.booking.bnovo.enabled, false);
  assert.equal(seed.booking.bnovo.uid, '');
  assert.ok(seed.cabins.every(c => c.bnovoRoomId === ''));
  const extra = structuredClone(fixture);
  for (const obj of [extra, extra.bnovo, extra.limits, extra.rooms]) obj.private = 'omit';
  assert.deepEqual(validateConfig(extra), fixture);
});

test('demo rejects missing, malformed or unsafe build settings', () => {
  const before = process.env.TOTEM_BNOVO_JSON;
  try {
    for (const invalid of ['', '{', 'null', '{}']) {
      process.env.TOTEM_BNOVO_JSON = invalid;
      assert.throws(demoConfig, /Bnovo|TOTEM_BNOVO_JSON/);
    }
    for (const [section, key, value] of [
      ['bnovo', 'uid', 'bad'], ['bnovo', 'lang', 'ru&other'], ['bnovo', 'bookingBaseUrl', 'https://other.invalid'],
      ['rooms', 'cabin-30', '001'], ['rooms', 'cabin-30', fixture.rooms['cabin-50']], ['rooms', 'cabin-30', undefined],
      ['limits', 'maxChildAge', 18], ['limits', 'defaultAdults', 0], ['limits', 'maxTotalGuests', 2],
    ]) {
      const bad = structuredClone(fixture);
      bad[section][key] = value;
      process.env.TOTEM_BNOVO_JSON = JSON.stringify(bad);
      assert.throws(demoConfig, /Invalid Bnovo/);
    }
    process.env.TOTEM_BNOVO_JSON = JSON.stringify(fixture);
    assert.deepEqual(demoConfig(), fixture);
  } finally {
    if (before === undefined) delete process.env.TOTEM_BNOVO_JSON;
    else process.env.TOTEM_BNOVO_JSON = before;
  }
});
