const H = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
export const json = (status, corpo, extra = {}) => Response.json(corpo, { status, headers: { ...H, ...extra } });
export const sha256 = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))]
  .map(b => b.toString(16).padStart(2, '0')).join('');
export const mesmaOrigem = r => r.headers.get('Origin') === new URL(r.url).origin;
export const cookie = (valor, segundos) => `__Host-sessao=${valor}; Path=/; Max-Age=${segundos}; HttpOnly; Secure; SameSite=Strict`;
export const tokenDe = r => /(?:^|;\s*)__Host-sessao=([a-f0-9]{64})(?:;|$)/.exec(r.headers.get('Cookie') || '')?.[1];
// bcrypt ignora o que passa de 72 bytes, por isso o limite
export const senhaValida = s => typeof s === 'string' && s.length >= 12 && new TextEncoder().encode(s).length <= 72;

export async function senhas(env, rota, dados) {
  const stub = env.SENHAS.get(env.SENHAS.idFromName('senhas'));
  const r = await stub.fetch('https://do/' + rota, { method: 'POST', body: JSON.stringify(dados) });
  if (!r.ok) throw new Error('serviço de senhas falhou');
  return r.json();
}

// Toda rota protegida deve começar por aqui e depois conferir pode(papel, recurso)
export async function usuarioDaSessao(request, env) {
  const t = tokenDe(request);
  if (!t) return null;
  return env.DB.prepare(`SELECT u.id, u.nome, u.email, u.papel, u.client_id FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expira_em > datetime('now') AND u.ativo = 1`).bind(await sha256(t)).first();
}
export const auditar = (env, userId, acao) =>
  env.DB.prepare('INSERT INTO audit_logs (user_id, acao) VALUES (?, ?)').bind(userId, acao).run();
