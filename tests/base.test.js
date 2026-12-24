import test from 'node:test';
import assert from 'node:assert/strict';
import { pode } from '../lib/permissoes.js';
import { onRequestPost } from '../functions/api/orcamentos.js';

const post = (env, campos = {}, origin = 'https://x.dev') => {
  const body = new FormData();
  for (const [k, v] of Object.entries(campos)) body.set(k, v);
  return onRequestPost({ request: new Request('https://x.dev/api/orcamentos', { method: 'POST', headers: { Origin: origin }, body }), env, waitUntil() {} });
};
const ok = { nome: 'A', contato: 'B', descricao: 'C' };

test('sem TURNSTILE_SECRET bloqueia o envio', async () => assert.equal((await post({}, ok)).status, 503));
test('sem token anti-robô recusa', async () => assert.equal((await post({ TURNSTILE_SECRET: 's' }, ok)).status, 400));
test('origem externa recusada', async () => assert.equal((await post({}, ok, 'https://mal.dev')).status, 403));
test('com verificação válida grava o pedido', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ success: true }));
  let gravou = false;
  const DB = { prepare: sql => ({ bind: () => ({ first: async () => ({ n: 0 }), run: async () => { gravou = sql.startsWith('INSERT'); } }) }) };
  const r = await post({ TURNSTILE_SECRET: 's', DB }, { ...ok, 'cf-turnstile-response': 't' });
  assert.equal(r.status, 200); assert.ok(gravou);
});
test('permissões negam por padrão', () => {
  assert.ok(pode('OWNER', 'financeiro'));
  assert.ok(!pode('ADMIN', 'financeiro'));
  for (const p of ['CLIENTE', 'toString', undefined]) assert.ok(!pode(p, 'clientes'));
});
