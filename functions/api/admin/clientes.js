import { json, mesmaOrigem, usuarioDaSessao } from '../../../lib/auth.js';
import { pode } from '../../../lib/permissoes.js';

async function autorizar(request, env) {
  const u = await usuarioDaSessao(request, env);
  if (!u) return { erro: json(401, { erro: 'Entre novamente' }) };
  if (!pode(u.papel, 'clientes')) return { erro: json(403, { erro: 'Sem permissão' }) };
  return { u };
}

export async function onRequestGet({ request, env }) {
  const { erro } = await autorizar(request, env);
  if (erro) return erro;
  const { results } = await env.DB.prepare('SELECT id, nome, contato, empresa FROM clients ORDER BY id DESC LIMIT 200').all();
  return json(200, { itens: results });
}

// Cria o cliente a partir de um orçamento, sem repetir o mesmo contato
export async function onRequestPost({ request, env }) {
  if (!mesmaOrigem(request)) return json(403, { erro: 'Origem não permitida' });
  const { u, erro } = await autorizar(request, env);
  if (erro) return erro;
  let id;
  try { ({ orcamento_id: id } = await request.json()); } catch { return json(400, { erro: 'Envio inválido' }); }
  if (!Number.isInteger(id)) return json(400, { erro: 'Dados inválidos' });
  const r = await env.DB.prepare(`INSERT INTO clients (nome, contato, empresa)
    SELECT o.nome, o.contato, o.empresa FROM orcamentos o WHERE o.id = ?
    AND NOT EXISTS (SELECT 1 FROM clients c WHERE lower(c.contato) = lower(o.contato))`).bind(id).run();
  if (!r.meta.changes) return json(409, { erro: 'Já existe cliente com esse contato, ou o pedido não existe' });
  await env.DB.prepare('INSERT INTO audit_logs (user_id, acao, entidade, entidade_id) VALUES (?,?,?,?)')
    .bind(u.id, 'cliente_criado', 'clients', String(r.meta.last_row_id ?? r.meta.lastInsertRowid)).run();
  return json(201, { ok: true });
}
