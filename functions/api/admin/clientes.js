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
  const { results } = await env.DB.prepare('SELECT id, nome, contato, empresa, documento, endereco FROM clients ORDER BY id DESC LIMIT 200').all();
  return json(200, { itens: results });
}

// Cria o cliente à mão ou a partir de um orçamento, sem repetir o mesmo contato
export async function onRequestPost({ request, env }) {
  if (!mesmaOrigem(request)) return json(403, { erro: 'Origem não permitida' });
  const { u, erro } = await autorizar(request, env);
  if (erro) return erro;
  let d;
  try { d = await request.json(); } catch { return json(400, { erro: 'Envio inválido' }); }
  let r;
  if (Number.isInteger(d?.orcamento_id)) {
    r = await env.DB.prepare(`INSERT INTO clients (nome, contato, empresa, documento, endereco)
      SELECT o.nome, o.contato, o.empresa, o.documento, o.endereco FROM orcamentos o WHERE o.id = ?
      AND NOT EXISTS (SELECT 1 FROM clients c WHERE lower(c.contato) = lower(o.contato))`).bind(d.orcamento_id).run();
  } else {
    const t = (k, max) => typeof d?.[k] === 'string' ? d[k].trim().slice(0, max) : '';
    const nome = t('nome', 80), contato = t('contato', 120);
    if (!nome || !contato) return json(400, { erro: 'Informe nome e contato' });
    r = await env.DB.prepare(`INSERT INTO clients (nome, contato, empresa, documento, endereco)
      SELECT ?1, ?2, ?3, ?4, ?5 WHERE NOT EXISTS (SELECT 1 FROM clients WHERE lower(contato) = lower(?2))`)
      .bind(nome, contato, t('empresa', 120), t('documento', 18), t('endereco', 200)).run();
  }
  if (!r.meta.changes) return json(409, { erro: 'Já existe cliente com esse contato, ou o pedido não existe' });
  await env.DB.prepare('INSERT INTO audit_logs (user_id, acao, entidade, entidade_id) VALUES (?,?,?,?)')
    .bind(u.id, 'cliente_criado', 'clients', String(r.meta.last_row_id ?? r.meta.lastInsertRowid)).run();
  return json(201, { ok: true });
}
