import { json, sha256, mesmaOrigem, cookie, senhas, auditar } from '../../../lib/auth.js';
const DURACAO = 8 * 3600;

export async function onRequestPost({ request, env }) {
  if (!mesmaOrigem(request)) return json(403, { erro: 'Origem não permitida' });
  if (!env.DB || !env.SENHAS) return json(503, { erro: 'Login não configurado' });
  let email, senha;
  try { ({ email, senha } = await request.json()); } catch { return json(400, { erro: 'Envio inválido' }); }
  if (typeof email !== 'string' || typeof senha !== 'string' || email.length > 120 || senha.length > 200)
    return json(400, { erro: 'Envio inválido' });
  email = email.trim().toLowerCase();

  // A tentativa é registrada antes de conferir, para rajadas não escaparem do limite
  const ip = await sha256('login:' + (request.headers.get('CF-Connecting-IP') || ''));
  const chave = await sha256(email) + ':' + ip;
  await env.DB.prepare("DELETE FROM login_attempts WHERE criado_em < datetime('now','-15 minutes')").run();
  await env.DB.prepare('INSERT INTO login_attempts (chave, ip) VALUES (?, ?)').bind(chave, ip).run();
  const n = await env.DB.prepare('SELECT SUM(chave = ?) AS conta, COUNT(*) AS ip FROM login_attempts WHERE ip = ?').bind(chave, ip).first();
  if (n.conta > 5 || n.ip > 20) return json(429, { erro: 'Muitas tentativas. Aguarde 15 minutos' });

  const u = await env.DB.prepare('SELECT id, nome, papel, senha_hash FROM users WHERE email = ? AND ativo = 1').bind(email).first();
  const { ok } = await senhas(env, 'verificar', { senha, hash: u?.senha_hash ?? null });
  if (!ok) { await auditar(env, u?.id ?? null, 'login_falhou'); return json(401, { erro: 'E-mail ou senha incorretos' }); }

  const token = [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('');
  await env.DB.prepare("DELETE FROM sessions WHERE expira_em <= datetime('now')").run();
  await env.DB.prepare("INSERT INTO sessions (token_hash, user_id, expira_em) VALUES (?, ?, datetime('now', ?))")
    .bind(await sha256(token), u.id, `+${DURACAO} seconds`).run();
  await env.DB.prepare('DELETE FROM login_attempts WHERE chave = ?').bind(chave).run();
  await auditar(env, u.id, 'login');
  return json(200, { nome: u.nome, papel: u.papel }, { 'Set-Cookie': cookie(token, DURACAO) });
}
