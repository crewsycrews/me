import { randomInt, randomUUID } from 'node:crypto';
import { statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { limitPerMinute } from './rate-limit.mjs';
import { acceptedConsent, consentVersion } from './consent.mjs';

const captchaLifetime = 10 * 60_000;

export function createBlogCommentsHandler({ store, ownerUserId, enabled, contentDir, origin = 'https://danilrodin.ru' }) {
  const directory = contentDir instanceof URL ? fileURLToPath(contentDir) : contentDir;
  const challenges = new Map();
  const limitCaptcha = limitPerMinute(60);
  const limitSubmission = limitPerMinute(40);

  return async (req, send, url) => {
    const captcha = url.pathname.endsWith('/captcha');
    const allow = captcha ? 'GET, OPTIONS' : 'GET, POST, OPTIONS';
    const requestOrigin = req.headers.origin;
    if (requestOrigin !== origin && (requestOrigin || req.method !== 'GET')) {
      return send(403, 'Forbidden', { Vary: 'Origin' });
    }
    const cors = { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' };
    if (req.method === 'OPTIONS') {
      return send(204, '', { ...cors, 'Access-Control-Allow-Methods': allow, 'Access-Control-Allow-Headers': 'Content-Type' });
    }
    const reply = (status, data, headers) => send(status, JSON.stringify(data), {
      ...cors, 'Content-Type': 'application/json; charset=utf-8', ...headers,
    });
    if (!enabled || !ownerUserId) return reply(404, { error: 'disabled' });
    if (req.method !== 'GET' && (captcha || req.method !== 'POST')) {
      return reply(405, {}, { Allow: allow });
    }

    const slug = url.searchParams.get('slug') || '';
    try {
      if (!/^[a-z0-9][a-z0-9-]{0,127}$/.test(slug) ||
          !statSync(join(directory, `${slug}.md`), { throwIfNoEntry: false })?.isFile()) {
        return reply(404, { error: 'post' });
      }

      if (req.method === 'GET' && !captcha) {
        const cursor = url.searchParams.get('before');
        const before = cursor === null ? Number.MAX_SAFE_INTEGER : Number(cursor);
        if (!Number.isSafeInteger(before) || before < 1) return reply(400, {});
        const comments = store.listBlogComments(slug, before);
        const hasMore = comments.length > 20;
        if (hasMore) comments.pop();
        return reply(200, { comments, next: hasMore ? comments.at(-1).id : null });
      }

      const retryAfter = captcha ? limitCaptcha() : limitSubmission();
      if (retryAfter) return reply(429, { error: 'rate' }, { 'Retry-After': String(retryAfter) });

      if (captcha) {
        const now = Date.now();
        for (const [id, challenge] of challenges) {
          if (challenge.expires <= now) challenges.delete(id);
        }
        const id = randomUUID();
        const left = randomInt(2, 20);
        const right = randomInt(2, 20);
        challenges.set(id, { slug, answer: String(left + right), expires: now + captchaLifetime });
        return reply(200, { id, question: `${left} + ${right} = ?` });
      }

      if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
        return reply(415, {});
      }
      const chunks = [];
      let size = 0;
      let data;
      try {
        for await (const chunk of req.iterator({ destroyOnReturn: false })) {
          size += chunk.length;
          if (size > 16_384) {
            req.resume();
            return reply(413, {});
          }
          chunks.push(chunk);
        }
        data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } catch {
        if (!req.aborted) return reply(400, {});
        return;
      }

      if (!acceptedConsent(data)) return reply(400, { error: 'consent' });
      const name = 'Гость';
      const body = typeof data?.body === 'string' ? data.body.trim() : '';
      const { captchaId, answer } = data ?? {};
      if (!body || body.length > 2000 ||
          typeof captchaId !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(captchaId) ||
          typeof answer !== 'string' || !/^\d{1,2}$/.test(answer)) {
        return reply(400, { error: 'fields' });
      }

      // Obvious emails and phone numbers are not suitable for public comments.
      if (/[\w.+-]+@[\w.-]+\.[a-zа-я]{2,}/iu.test(body) || /(?:\+\d|\b[78]\s*\(?\d{3}\)?)[\d()\s-]{8,}/.test(body)) return reply(400, { error: 'identifying' });
      const saved = store.findBlogCommentByCaptcha(captchaId);
      if (saved?.slug === slug && saved.name === name && saved.body === body) return reply(202, { accepted: true });
      const challenge = challenges.get(captchaId);
      if (!challenge || challenge.slug !== slug || challenge.expires <= Date.now()) {
        return reply(422, { error: 'captcha' });
      }
      if (challenge.answer !== answer) {
        challenges.delete(captchaId);
        return reply(422, { error: 'captcha' });
      }

      store.transaction(() => {
        const id = store.addBlogComment(slug, captchaId, name, body, consentVersion);
        store.enqueue(ownerUserId, {
          text: `Комментарий #${id} на модерации\n${origin}/blog/${slug}/\n\n${name}\n\n${body}\n\nПроверьте текст: не публикуйте имена, контакты, адреса и другие идентифицирующие данные.\n/approve ${id} — опубликовать только обезличенный текст\n/reject ${id} — отклонить или скрыть`,
        });
      });
      challenges.delete(captchaId);
      return reply(202, { accepted: true });
    } catch {
      console.error('blog_comments_failed');
      return reply(503, {});
    }
  };
}
