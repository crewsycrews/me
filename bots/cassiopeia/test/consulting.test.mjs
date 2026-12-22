import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { Store } from '../src/store.mjs';
import { createHttpServer } from '../src/http.mjs';
import { deliverPending } from '../src/max.mjs';

test('consulting form saves and queues once, and phone is returned only by the reveal endpoint', async t => {
  const store = new Store();
  const origin = 'https://danilrodin.ru';
  const phone = '+70000000000';
  const server = createHttpServer({ store, ownerUserId: 99, consulting: { enabled: true, origin, phone } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => { await new Promise(resolve => server.close(resolve)); store.close(); });

  const url = `http://127.0.0.1:${server.address().port}/consulting/`;
  const post = (path, body, requestOrigin = origin) => fetch(url + path, {
    method: 'POST', headers: { Origin: requestOrigin, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const preflight = await fetch(url + 'lead', {
    method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'POST' },
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin);

  const lead = { requestId: randomUUID(), replyTo: 'test@example.org', task: 'Тестовая задача', consent: true, consentVersion: '2026-12-22' };
  assert.equal((await post('lead', { ...lead, consent: false })).status, 400);
  assert.equal((await post('lead', { ...lead, consentVersion: 'outdated' })).status, 400);
  assert.equal((await post('lead', { ...lead, consent: undefined })).status, 400);
  assert.equal((await post('lead', lead, 'https://example.org')).status, 403);
  assert.equal((await post('lead', { ...lead, task: ' '.repeat(3) })).status, 400);
  assert.equal((await post('lead', { ...lead, task: 'a'.repeat(17000) })).status, 413);
  assert.equal(store.backlog().count, 0);

  const enqueue = store.enqueue.bind(store);
  store.enqueue = () => { throw new Error('test disk error'); };
  assert.equal((await post('lead', lead)).status, 503);
  assert.equal(store.findLeadId(`consulting:${lead.requestId}`), undefined);
  store.enqueue = enqueue;
  assert.deepEqual(await (await post('lead', lead)).json(), { accepted: true });
  assert.equal((await post('lead', lead)).status, 202);
  assert.equal(store.backlog().count, 1);
  const saved = JSON.parse(store.db.prepare('SELECT data FROM leads').get().data);
  assert.equal(saved.consent.version, '2026-12-22');
  assert.equal(saved.consent.purpose, 'consulting');
  assert.ok(Math.abs(Date.now() - new Date(saved.consent.acceptedAt).getTime()) < 5000);

  const calls = [];
  await deliverPending(store, async (...args) => { calls.push(args); });
  assert.equal(calls.length, 1);
  assert.match(calls[0][1], /user_id=99/);
  assert.match(calls[0][2].text, /test@example\.org[\s\S]*Тестовая задача/);

  assert.equal((await fetch(url + 'phone', { headers: { Origin: origin } })).status, 405);
  assert.equal((await post('phone', {}, 'https://example.org')).status, 403);
  const response = await post('phone', {});
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await response.json(), { phone });
});
