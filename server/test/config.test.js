import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { it } from 'node:test';

// La configuración se evalúa al importar, así que cada caso corre en un proceso aparte.
function load(env) {
  return spawnSync(process.execPath, ['--input-type=module', '-e', "await import('./src/config.js')"], {
    cwd: new URL('..', import.meta.url),
    env: { PATH: process.env.PATH, ...env },
    encoding: 'utf8',
  });
}

it('en producción no arranca sin las variables obligatorias', () => {
  const res = load({ NODE_ENV: 'production' });
  assert.notEqual(res.status, 0);
  assert.match(res.stderr, /DATABASE_URL, REDIS_URL, IP_HASH_SALT/);
});

it('en producción exige SESSION_SECRET si hay contraseña de administración', () => {
  const res = load({ NODE_ENV: 'production', DATABASE_URL: 'postgres://x', REDIS_URL: 'redis://x', IP_HASH_SALT: 's', ADMIN_PASSWORD: 'p' });
  assert.match(res.stderr, /SESSION_SECRET/);
});

it('en producción arranca con todo configurado y en desarrollo usa valores por defecto', () => {
  assert.equal(load({ NODE_ENV: 'production', DATABASE_URL: 'postgres://x', REDIS_URL: 'redis://x', IP_HASH_SALT: 's' }).status, 0);
  assert.equal(load({ NODE_ENV: 'development' }).status, 0);
});
