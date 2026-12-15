import assert from 'node:assert/strict';
import { after, before, it } from 'node:test';
import request from 'supertest';
import { setupIntegration } from './helpers.js';

let ctx;
before(async () => {
  ctx = await setupIntegration({ RATE_LIMIT_MAX_CREATES: '3', RATE_LIMIT_WINDOW: '3600' });
});
after(async () => {
  await ctx?.teardown();
});

it('limita la creación de enlaces por IP', async () => {
  const create = (ip) => request(ctx.app).post('/api/links').set('X-Forwarded-For', ip).send({ url: 'https://ejemplo.com' });

  for (let i = 0; i < 3; i += 1) await create('203.0.113.7').expect(201);
  const limited = await create('203.0.113.7').expect(429);
  assert.equal(limited.body.error.code, 'rate_limited');
  assert.ok(Number(limited.headers['retry-after']) > 0);

  // Otra IP tiene su propio contador.
  await create('203.0.113.8').expect(201);
});

it('con CLIENT_IP_HEADER usa esa cabecera y no X-Forwarded-For', async () => {
  const { config } = await import('../src/config.js');
  const previous = config.clientIpHeader;
  config.clientIpHeader = 'cf-connecting-ip';
  try {
    const create = (ip, spoof) =>
      request(ctx.app).post('/api/links').set('CF-Connecting-IP', ip).set('X-Forwarded-For', spoof).send({ url: 'https://ejemplo.com' });
    for (let i = 0; i < 3; i += 1) await create('198.51.100.9', `10.0.0.${i}`).expect(201);
    // Cambiar X-Forwarded-For no evita el límite.
    await create('198.51.100.9', '10.9.9.9').expect(429);
  } finally {
    config.clientIpHeader = previous;
  }
});
