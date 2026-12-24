import { json, sha256, mesmaOrigem, cookie, tokenDe } from '../../../lib/auth.js';
export async function onRequestPost({ request, env }) {
  if (!mesmaOrigem(request)) return json(403, { erro: 'Origem não permitida' });
  const t = tokenDe(request);
  if (t) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(t)).run();
  return json(200, { ok: true }, { 'Set-Cookie': cookie('', 0) });
}
