import assert from 'node:assert/strict';
import test from 'node:test';
import { processUpdate } from '../src/bot.mjs';
import { createHttpServer } from '../src/http.mjs';
import { Store } from '../src/store.mjs';

test('blog comments require a fresh CAPTCHA and stay private until the owner approves them', async t => {
  const store = new Store();
  const origin = 'https://danilrodin.ru';
  const ownerUserId = 99;
  const contentDir = new URL('../../../content/', import.meta.url);
  const server = createHttpServer({ store, ownerUserId, blogComments: { enabled: true, origin, contentDir } });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  t.after(async () => { await new Promise(resolve => server.close(resolve)); store.close(); });

  const slug = '2025-03-25-zed';
  const base = `http://127.0.0.1:${server.address().port}/blog/comments`;
  const endpoint = `${base}?slug=${slug}`;
  const post = (body, url = endpoint, requestOrigin = origin) => fetch(url, {
    method: 'POST', headers: { Origin: requestOrigin, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const list = async () => (await (await fetch(endpoint, { headers: { Origin: origin } })).json()).comments;
  const challenge = async () => {
    const response = await fetch(`${base}/captcha?slug=${slug}`, { headers: { Origin: origin } });
    assert.equal(response.status, 200);
    const { id, question } = await response.json();
    const [left, right] = question.match(/\d+/g).map(Number);
    return { captchaId: id, answer: String(left + right) };
  };
  const moderate = (mid, userId, text) => processUpdate(store, {
    update_type: 'message_created',
    message: { recipient: { chat_type: 'dialog' }, sender: { user_id: userId }, body: { mid, text } },
  }, { ownerUserId });

  const preflight = await fetch(endpoint, {
    method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'POST' },
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin);
  assert.equal((await fetch(`${base}?slug=unknown-post`)).status, 404);
  assert.deepEqual(await list(), []);

  const fields = { name: 'Имя не сохраняется', body: '<b>Обычный текст</b>', consent: true, consentVersion: '2026-12-22' };
  const first = { ...fields, ...await challenge() };
  assert.equal((await post(first, endpoint, 'https://example.org')).status, 403);
  assert.equal((await post({ ...first, answer: '0' })).status, 422);
  assert.equal((await post(first)).status, 422);
  const valid = { ...fields, ...await challenge() };
  assert.equal((await post(valid, `${base}?slug=2025-09-11-mysql-to-pg`)).status, 422);
  assert.equal((await post({ ...valid, body: 'a'.repeat(17_000) })).status, 413);
  assert.equal((await post({ ...valid, consent: false })).status, 400);
  assert.equal((await post({ ...valid, body: 'Email fake@example.org' })).status, 400);
  assert.equal((await post({ ...valid, body: 'Телефон +7 999 123 45 67' })).status, 400);
  assert.equal((await post(valid)).status, 202);
  assert.equal((await post(valid)).status, 202);
  assert.equal((await post({ ...valid, body: 'Another comment' })).status, 422);
  assert.deepEqual(await list(), []);
  assert.equal(store.backlog().count, 1);
  const [{ chat_id: recipient, payload }] = store.pending();
  assert.equal(recipient, ownerUserId);
  assert.match(JSON.parse(payload).text, /Обычный текст[\s\S]*\/approve 1[\s\S]*\/reject 1/);

  moderate('other-approve', 42, '/approve 1');
  assert.deepEqual(await list(), []);
  moderate('owner-approve', ownerUserId, '/approve 1');
  const [visible] = await list();
  assert.deepEqual(Object.keys(visible).sort(), ['body', 'createdAt', 'id', 'name']);
  assert.equal(visible.body, fields.body);
  assert.equal(visible.name, 'Гость');
  const saved = store.db.prepare('SELECT consent_version,consent_at,name FROM blog_comments WHERE id=1').get();
  assert.equal(saved.name, 'Гость');
  assert.equal(saved.consent_version, '2026-12-22');
  assert.ok(Math.abs(Date.now() - saved.consent_at) < 5000);
  moderate('owner-reject', ownerUserId, '/reject 1');
  assert.deepEqual(await list(), []);

  const pending = { ...fields, ...await challenge() };
  assert.equal((await post(pending)).status, 202);
  moderate('reject-pending', ownerUserId, '/reject 2');
  moderate('approve-rejected', ownerUserId, '/approve 2');
  assert.deepEqual(await list(), []);
  store.db.prepare("INSERT INTO blog_comments(slug,captcha_id,name,body,created,status) VALUES (?, ?, ?, ?, ?, 'approved')").run(slug,'legacy','Legacy synthetic name','Old comment',Date.now());
  assert.deepEqual(await list(), []);
  assert.equal(store.db.prepare('SELECT count(*) AS n FROM blog_comments').get().n,3);
});
