import { json, mesmaOrigem, usuarioDaSessao } from '../../../lib/auth.js';
import { pode } from '../../../lib/permissoes.js';
const STATUS = ['preparando','aguardando_cliente','assinado_cliente','aguardando_vibe','assinado_ambos','aguardando_validacao','validado','cancelado'];

async function autorizar(request, env) {
  const u = await usuarioDaSessao(request, env);
  if (!u) return { erro: json(401, { erro: 'Entre novamente' }) };
  if (!pode(u.papel, 'documentos')) return { erro: json(403, { erro: 'Sem permissão' }) };
  return { u };
}
const auditar = (env, u, acao, id) => env.DB.prepare('INSERT INTO audit_logs (user_id, acao, entidade, entidade_id) VALUES (?,?,?,?)')
  .bind(u.id, acao, 'contracts', String(id)).run();

export async function onRequestGet({ request, env }) {
  const { erro } = await autorizar(request, env);
  if (erro) return erro;
  const { results } = await env.DB.prepare('SELECT id, numero, cliente, dados, status, criado_em FROM contracts ORDER BY id DESC LIMIT 200').all();
  return json(200, { itens: results });
}

// POST grava um contrato novo (nunca sobrescreve); PATCH muda só o status
async function gravar({ request, env }, novo) {
  if (!mesmaOrigem(request)) return json(403, { erro: 'Origem não permitida' });
  const { u, erro } = await autorizar(request, env);
  if (erro) return erro;
  let d;
  try { d = await request.json(); } catch { return json(400, { erro: 'Envio inválido' }); }
  if (!novo) {
    if (!Number.isInteger(d?.id) || !STATUS.includes(d.status)) return json(400, { erro: 'Dados inválidos' });
    const r = await env.DB.prepare('UPDATE contracts SET status = ? WHERE id = ?').bind(d.status, d.id).run();
    if (!r.meta.changes) return json(404, { erro: 'Contrato não encontrado' });
    await auditar(env, u, 'status:' + d.status, d.id);
    return json(200, { ok: true });
  }
  const x = d?.dados, texto = JSON.stringify(x ?? null);
  if (!x || typeof x.numero !== 'string' || !x.numero.trim() || typeof x.cli_nome !== 'string' || !x.cli_nome.trim() || texto.length > 10000)
    return json(400, { erro: 'Dados inválidos' });
  const r = await env.DB.prepare('INSERT OR IGNORE INTO contracts (numero, cliente, dados) VALUES (?,?,?)')
    .bind(x.numero.trim().slice(0, 40), x.cli_nome.trim().slice(0, 120), texto).run();
  if (!r.meta.changes) return json(409, { erro: 'Já existe contrato com esse número' });
  await auditar(env, u, 'contrato_salvo', x.numero);
  return json(201, { ok: true });
}
export const onRequestPost = c => gravar(c, true);
export const onRequestPatch = c => gravar(c, false);
