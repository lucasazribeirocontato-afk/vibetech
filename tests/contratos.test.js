import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { onRequestPost, onRequestPatch, onRequestGet } from '../functions/api/admin/contratos.js';
import { sha256 } from '../lib/auth.js';

test('salva, não repete número, muda status e exige login', async () => {
  const db = new DatabaseSync(':memory:');
  for (const f of ['schema.sql', 'migrations/0003_fundacao_acesso.sql', 'migrations/0006_contratos.sql']) db.exec(readFileSync(f, 'utf8'));
  const DB = { prepare(sql) { const s = db.prepare(sql); const make = v => ({ bind: (...a) => make(a), first: async () => s.get(...v),
    all: async () => ({ results: s.all(...v) }), run: async () => ({ meta: s.run(...v) }) }); return make([]); } };
  const t = 'a'.repeat(64);
  db.exec("INSERT INTO users (email,nome,senha_hash,papel) VALUES ('a@x','a','h','OWNER')");
  db.prepare("INSERT INTO sessions (token_hash,user_id,expira_em) VALUES (?,1,datetime('now','+1 hour'))").run(await sha256(t));
  const c = (method, body, cookie = t) => ({ env: { DB }, request: new Request('https://x.dev/api/admin/contratos', { method,
    body: body && JSON.stringify(body), headers: { Origin: 'https://x.dev', Cookie: '__Host-sessao=' + cookie } }) });
  const body = { dados: { numero: '001', cli_nome: 'Ana' } };
  assert.equal((await onRequestGet(c('GET', undefined, ''))).status, 401);
  assert.equal((await onRequestPost(c('POST', body))).status, 201);
  assert.equal((await onRequestPost(c('POST', body))).status, 409);
  assert.equal((await onRequestPatch(c('PATCH', { id: 1, status: 'validado' }))).status, 200);
  assert.equal((await (await onRequestGet(c('GET'))).json()).itens[0].status, 'validado');
});
