import { json, sha256, mesmaOrigem, usuarioDaSessao, tokenDe, senhaValida, senhas, auditar } from '../../../lib/auth.js';

export async function onRequestPost({ request, env }) {
  if (!mesmaOrigem(request)) return json(403, { erro: 'Origem não permitida' });
  const u = await usuarioDaSessao(request, env);
  if (!u) return json(401, { erro: 'Entre novamente' });
  let atual, nova;
  try { ({ atual, nova } = await request.json()); } catch { return json(400, { erro: 'Envio inválido' }); }
  if (typeof atual !== 'string' || atual.length > 200 || !senhaValida(nova))
    return json(400, { erro: 'A nova senha precisa ter de 12 a 72 caracteres' });

  // Limita o teste da senha atual por quem estiver com a sessão aberta
  const chave = 'troca:' + u.id;
  await env.DB.prepare("DELETE FROM login_attempts WHERE criado_em < datetime('now','-15 minutes')").run();
  await env.DB.prepare('INSERT INTO login_attempts (chave, ip) VALUES (?, ?)').bind(chave, chave).run();
  const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM login_attempts WHERE chave = ?').bind(chave).first();
  if (n > 5) return json(429, { erro: 'Muitas tentativas. Aguarde 15 minutos' });

  const { senha_hash } = await env.DB.prepare('SELECT senha_hash FROM users WHERE id = ?').bind(u.id).first();
  if (!(await senhas(env, 'verificar', { senha: atual, hash: senha_hash })).ok) return json(400, { erro: 'Senha atual incorreta' });
  const { hash } = await senhas(env, 'hash', { senha: nova });
  await env.DB.prepare('UPDATE users SET senha_hash = ? WHERE id = ?').bind(hash, u.id).run();
  // Derruba as outras sessões
  await env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?').bind(u.id, await sha256(tokenDe(request))).run();
  await env.DB.prepare('DELETE FROM login_attempts WHERE chave = ?').bind(chave).run();
  await auditar(env, u.id, 'senha_trocada');
  return json(200, { ok: true });
}
