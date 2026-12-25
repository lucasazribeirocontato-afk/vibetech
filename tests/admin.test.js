import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { onRequestGet, onRequestPatch } from '../functions/api/admin/orcamentos.js';
import { sha256 } from '../lib/auth.js';

const db = new DatabaseSync(':memory:');
for (const f of ['schema.sql', 'migrations/0003_fundacao_acesso.sql', 'migrations/0005_dados_contrato.sql']) db.exec(readFileSync(f, 'utf8'));
const DB = { prepare(sql) { const s = db.prepare(sql); const make = v => ({
  bind: (...a) => make(a), first: async () => s.get(...v), all: async () => ({ results: s.all(...v) }),
  run: async () => ({ meta: s.run(...v) }) }); return make([]); } };
const token = { OWNER: 'a'.repeat(64), SUPORTE: 'b'.repeat(64) };
for (const [papel, t] of Object.entries(token)) {
  const id = db.prepare('INSERT INTO users (email,nome,senha_hash,papel) VALUES (?,?,?,?)').run(papel + '@x', papel, 'h', papel).lastInsertRowid;
  db.prepare("INSERT INTO sessions (token_hash,user_id,expira_em) VALUES (?,?,datetime('now','+1 hour'))").run(await sha256(t), id);
}
db.exec("INSERT INTO orcamentos (nome,contato,descricao) VALUES ('Ana','1','d')");
const req = (papel, { query = '', body, origin = 'https://x.dev' } = {}) => ({ env: { DB }, request: new Request('https://x.dev/api/admin/orcamentos' + query, {
  method: body ? 'PATCH' : 'GET', body: body && JSON.stringify(body),
  headers: { Origin: origin, Cookie: papel ? '__Host-sessao=' + token[papel] : '' } }) });

test('exige sessão e permissão', async () => {
  assert.equal((await onRequestGet(req())).status, 401);
  assert.equal((await onRequestGet(req('SUPORTE'))).status, 403);
});
test('lista e busca', async () => {
  assert.equal((await (await onRequestGet(req('OWNER', { query: '?busca=an' }))).json()).itens.length, 1);
  assert.equal((await (await onRequestGet(req('OWNER', { query: '?busca=%25' }))).json()).itens.length, 0);
});
test('muda status, audita e valida', async () => {
  const body = { id: 1, status: 'em_analise' };
  assert.equal((await onRequestPatch(req('OWNER', { body, origin: 'https://mal' }))).status, 403);
  assert.equal((await onRequestPatch(req('OWNER', { body: { id: 1, status: 'x' } }))).status, 400);
  assert.equal((await onRequestPatch(req('OWNER', { body }))).status, 200);
  assert.equal(db.prepare('SELECT count(*) n FROM audit_logs').get().n, 1);
});

test('cria cliente uma vez só', async () => {
  const { onRequestPost } = await import('../functions/api/admin/clientes.js');
  const post = papel => onRequestPost({ env: { DB }, request: new Request('https://x.dev/api/admin/clientes', { method: 'POST',
    body: '{"orcamento_id":1}', headers: { Origin: 'https://x.dev', Cookie: '__Host-sessao=' + token[papel] } }) });
  assert.equal((await post('SUPORTE')).status, 403);
  assert.equal((await post('OWNER')).status, 201);
  assert.equal((await post('OWNER')).status, 409);
});
test('troca de senha exige a atual e derruba outras sessões', async () => {
  db.exec('CREATE TABLE IF NOT EXISTS login_attempts (chave TEXT, ip TEXT, criado_em TEXT DEFAULT (datetime(\'now\')))');
  const { onRequestPost } = await import('../functions/api/auth/senha.js');
  const SENHAS = { idFromName: () => 1, get: () => ({ fetch: async (url, o) => Response.json(url.endsWith('hash')
    ? { hash: 'novo' } : { ok: JSON.parse(o.body).senha === 'certa' }) }) };
  db.prepare("INSERT INTO sessions (token_hash,user_id,expira_em) VALUES ('outra',1,datetime('now','+1 hour'))").run();
  const post = atual => onRequestPost({ env: { DB, SENHAS }, request: new Request('https://x.dev/api/auth/senha', { method: 'POST',
    body: JSON.stringify({ atual, nova: 'nova-senha-longa' }), headers: { Origin: 'https://x.dev', Cookie: '__Host-sessao=' + token.OWNER } }) });
  assert.equal((await post('errada')).status, 400);
  assert.equal((await post('certa')).status, 200);
  assert.equal(db.prepare("SELECT count(*) n FROM sessions WHERE token_hash='outra'").get().n, 0);
});
test('cadastra cliente manual', async () => {
  const { onRequestPost } = await import('../functions/api/admin/clientes.js');
  const post = body => onRequestPost({ env: { DB }, request: new Request('https://x.dev/api/admin/clientes', { method: 'POST',
    body: JSON.stringify(body), headers: { Origin: 'https://x.dev', Cookie: '__Host-sessao=' + token.OWNER } }) });
  assert.equal((await post({ nome: 'Bia' })).status, 400);
  assert.equal((await post({ nome: 'Bia', contato: 'b@x.com', documento: '123' })).status, 201);
  assert.equal((await post({ nome: 'Bia', contato: 'B@x.com' })).status, 409);
});
