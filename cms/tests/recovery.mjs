import assert from 'node:assert/strict';
import test from 'node:test';

class Storage {
  getItem(key) { return this[key] ?? null; }
  setItem(key, value) { this[key] = value; }
  removeItem(key) { delete this[key]; }
}

for (const [name, value] of Object.entries({
  location: { pathname: '/test-editor/' }, sessionStorage: new Storage(), localStorage: new Storage(),
})) Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });

const { keep, recover, forget } = await import('../assets/recovery.js');
const form = {
  editor: { action: 'technical', tab: 'llms.txt' }, page: '/information/',
  changes: [{ path: 'technical.llms', before: 'Прежний текст', after: 'Новый текст '.repeat(2500) }],
};

test('only ciphertext in persistent storage, same-tab recovery and cleanup', async () => {
  await keep(form);
  assert.equal(Object.keys(localStorage).length, 1);
  assert.ok(!JSON.stringify(localStorage).includes('Новый текст'));
  const firstTab = sessionStorage;
  globalThis.sessionStorage = new Storage();
  assert.equal(await recover(), null);
  globalThis.sessionStorage = firstTab;
  assert.deepEqual(await recover(), form);
  forget();
  assert.equal(Object.keys(localStorage).length, 0);
  assert.equal(Object.keys(sessionStorage).length, 0);
});

test('new edits replace the previous copy and expire after one hour', async () => {
  const now = Date.now;
  try {
    await keep(form);
    await keep({ ...form, page: '/' });
    assert.equal(Object.keys(localStorage).length, 1);
    assert.equal((await recover()).page, '/');
    Date.now = () => now() + 3600001;
    await assert.rejects(recover(), /Срок хранения/);
    assert.equal(Object.keys(localStorage).length, 0);
    assert.equal(Object.keys(sessionStorage).length, 0);
  } finally {
    Date.now = now;
  }
});
