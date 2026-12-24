// Cria o primeiro OWNER. Só funciona com SETUP_TOKEN e sem nenhum usuário.
import { json, sha256, mesmaOrigem, senhaValida, senhas, auditar } from '../../lib/auth.js';
export async function onRequestPost({ request, env }) {
  if (!env.SETUP_TOKEN || env.SETUP_TOKEN.length < 32) return json(404, { erro: 'Rota não encontrada' });
  if (!mesmaOrigem(request)) return json(403, { erro: 'Origem não permitida' });
  let d;
  try { d = await request.json(); } catch { return json(400, { erro: 'Envio inválido' }); }
  if (await sha256(String(d?.token)) !== await sha256(env.SETUP_TOKEN)) return json(401, { erro: 'Não autorizado' });
  const email = String(d.email || '').trim().toLowerCase(), nome = String(d.nome || '').trim().slice(0, 80);
  if (!email.includes('@') || email.length > 120 || !nome || !senhaValida(d.senha))
    return json(400, { erro: 'Informe nome, e-mail e senha de 12 a 72 caracteres' });
  const { hash } = await senhas(env, 'hash', { senha: d.senha });
  const r = await env.DB.prepare(`INSERT INTO users (email, nome, senha_hash, papel)
    SELECT ?, ?, ?, 'OWNER' WHERE NOT EXISTS (SELECT 1 FROM users)`).bind(email, nome, hash).run();
  if (!r.meta.changes) return json(409, { erro: 'Configuração inicial já feita' });
  await auditar(env, r.meta.last_row_id, 'owner_criado');
  return json(201, { ok: true });
}
