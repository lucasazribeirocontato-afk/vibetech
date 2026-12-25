import { json, mesmaOrigem, usuarioDaSessao } from '../../../lib/auth.js';
import { pode } from '../../../lib/permissoes.js';
export const STATUS = ['novo','em_analise','aguardando_info','proposta_enviada','aprovado','recusado','cancelado'];

async function autorizar(request, env) {
  const u = await usuarioDaSessao(request, env);
  if (!u) return { erro: json(401, { erro: 'Entre novamente' }) };
  if (!pode(u.papel, 'orcamentos')) return { erro: json(403, { erro: 'Sem permissão' }) };
  return { u };
}

export async function onRequestGet({ request, env }) {
  const { erro } = await autorizar(request, env);
  if (erro) return erro;
  const q = new URL(request.url).searchParams;
  const status = STATUS.includes(q.get('status')) ? q.get('status') : '';
  const busca = (q.get('busca') || '').trim().slice(0, 40);
  const pagina = Math.max(1, parseInt(q.get('pagina'), 10) || 1);
  // instr evita que % e _ digitados virem curingas
  const { results } = await env.DB.prepare(`SELECT id, nome, contato, empresa, servico, descricao, valor, prazo, arquivo_nome, documento, endereco, status, criado_em
    FROM orcamentos WHERE (?1 = '' OR status = ?1)
    AND (?2 = '' OR instr(lower(nome || ' ' || contato || ' ' || coalesce(empresa,'')), lower(?2)) > 0)
    ORDER BY id DESC LIMIT 21 OFFSET ?3`).bind(status, busca, (pagina - 1) * 20).all();
  return json(200, { itens: results.slice(0, 20), temMais: results.length > 20 });
}

export async function onRequestPatch({ request, env }) {
  if (!mesmaOrigem(request)) return json(403, { erro: 'Origem não permitida' });
  const { u, erro } = await autorizar(request, env);
  if (erro) return erro;
  let id, status;
  try { ({ id, status } = await request.json()); } catch { return json(400, { erro: 'Envio inválido' }); }
  if (!Number.isInteger(id) || !STATUS.includes(status)) return json(400, { erro: 'Dados inválidos' });
  const r = await env.DB.prepare('UPDATE orcamentos SET status = ? WHERE id = ?').bind(status, id).run();
  if (!r.meta.changes) return json(404, { erro: 'Orçamento não encontrado' });
  await env.DB.prepare('INSERT INTO audit_logs (user_id, acao, entidade, entidade_id) VALUES (?,?,?,?)')
    .bind(u.id, 'status:' + status, 'orcamentos', String(id)).run();
  return json(200, { ok: true });
}
