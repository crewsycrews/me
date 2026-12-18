function limitPerMinute(max) {
  let until = 0;
  let count = 0;
  return () => {
    const now = Date.now();
    if (now >= until) {
      until = now + 60_000;
      count = 0;
    }
    if (count < max) {
      count++;
      return 0;
    }
    return Math.ceil((until - now) / 1000);
  };
}

export function createConsultingHandler({ store, ownerUserId, enabled, phone, origin = 'https://danilrodin.ru' }) {
  const limitLead = limitPerMinute(12);
  const limitPhone = limitPerMinute(60);

  return async (req, send, path) => {
    if (req.headers.origin !== origin) return send(403, 'Forbidden', { Vary: 'Origin' });
    const cors = { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' };
    if (req.method === 'OPTIONS') {
      return send(204, '', { ...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' });
    }

    const reply = (status, data, headers) => send(status, JSON.stringify(data), {
      ...cors, 'Content-Type': 'application/json; charset=utf-8', ...headers,
    });
    if (req.method !== 'POST') return reply(405, {}, { Allow: 'POST, OPTIONS' });
    if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return reply(415, {});
    }

    const revealPhone = path === '/consulting/phone';
    if (revealPhone ? !phone : !enabled || !ownerUserId) return reply(503, {});
    const retryAfter = revealPhone ? limitPhone() : limitLead();
    if (retryAfter) return reply(429, {}, { 'Retry-After': String(retryAfter) });

    const chunks = [];
    let size = 0;
    let data;
    try {
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 16_384) {
          reply(413, {});
          req.resume();
          return;
        }
        chunks.push(chunk);
      }
      data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      if (!req.aborted) return reply(400, {});
      return;
    }
    if (revealPhone) return reply(200, { phone });

    const { requestId, replyTo, task } = data ?? {};
    const contact = typeof replyTo === 'string' ? replyTo.trim() : '';
    const request = typeof task === 'string' ? task.trim() : '';
    if (typeof requestId !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(requestId) ||
        !contact || contact.length > 180 || !request || request.length > 2000) {
      return reply(400, {});
    }

    try {
      store.transaction(() => {
        const key = `consulting:${requestId}`;
        if (store.findLeadId(key)) return;
        const id = store.addLead(key, { contact, request, attribution: { source: 'consulting_form', page: '/consulting' } });
        store.enqueue(ownerUserId, { text: `Заявка #${id} с danilrodin.ru/consulting\n\nКуда ответить: ${contact}\n\nЗадача:\n${request}` });
      });
      return reply(202, { accepted: true });
    } catch {
      console.error('consulting_storage_failed');
      return reply(503, {});
    }
  };
}
