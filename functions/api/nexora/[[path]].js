const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });

async function tokenMatches(received, expected) {
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(received)),
    crypto.subtle.digest('SHA-256', enc.encode(expected))
  ]);
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export async function onRequest({ request, env, params }) {
  if (!env.NEXORA_API_TOKEN || env.NEXORA_API_TOKEN.length < 32) return reply({ error: 'API não configurada' }, 503);
  const authorization = request.headers.get('Authorization') || '';
  const received = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!received || !(await tokenMatches(received, env.NEXORA_API_TOKEN))) return reply({ error: 'Não autorizado' }, 401);
  if (!env.DB) return reply({ error: 'Banco D1 não configurado' }, 503);

  const route = [].concat(params.path || []).join('/');
  if (route === 'quotes' && request.method === 'GET') {
    const url = new URL(request.url);
    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit')) || 100));
    const { results } = await env.DB.prepare(`
      SELECT CAST(id AS TEXT) AS id, criado_em AS created_at, nome AS name, CASE WHEN contato LIKE '%@%' THEN contato ELSE '' END AS email,
             CASE WHEN contato LIKE '%@%' THEN '' ELSE contato END AS phone, empresa AS company, servico AS service, valor AS budget,
             descricao AS message
      FROM orcamentos
      WHERE synced_at IS NULL
      ORDER BY criado_em ASC, id ASC
      LIMIT ?
    `).bind(limit).all();
    return reply({ quotes: results });
  }

  if (route === 'quotes/ack' && request.method === 'POST') {
    let body;
    try { body = await request.json(); } catch { return reply({ error: 'JSON inválido' }, 400); }
    const ids = Array.isArray(body?.ids) ? [...new Set(body.ids.map(Number).filter(Number.isInteger))].slice(0, 200) : [];
    if (!ids.length) return reply({ ok: true, updated: 0 });
    // D1 aceita no máximo 100 parâmetros por consulta: confirma em lotes de 50
    const agora = new Date().toISOString();
    const lotes = [];
    for (let i = 0; i < ids.length; i += 50) lotes.push(ids.slice(i, i + 50));
    const resultados = await env.DB.batch(lotes.map(l =>
      env.DB.prepare(`UPDATE orcamentos SET synced_at = ? WHERE synced_at IS NULL AND id IN (${l.map(() => '?').join(',')})`).bind(agora, ...l)));
    return reply({ ok: true, updated: resultados.reduce((t, r) => t + (r.meta?.changes ?? 0), 0) });
  }

  return reply({ error: 'Rota não encontrada' }, 404);
}
