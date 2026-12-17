const resposta = (status, erro) => Response.json(erro ? { erro } : { ok: true }, { status });

export async function onRequestPost({ request, env }) {
  if (request.headers.get('Origin') !== new URL(request.url).origin) return resposta(403, 'Origem não permitida');
  if (Number(request.headers.get('Content-Length')) > 1_200_000) return resposta(413, 'Envio grande demais');
  let d;
  try { d = await request.formData(); } catch { return resposta(400, 'Envio inválido'); }
  if (d.get('site')) return resposta(200); // campo-isca para robôs

  const texto = (campo, max) => String(d.get(campo) || '').trim().slice(0, max);
  const nome = texto('nome', 80), contato = texto('contato', 120), descricao = texto('descricao', 2000);
  if (!nome || !contato || !descricao) return resposta(400, 'Preencha nome, contato e descrição');

  // Limite geral: até 5 pedidos por minuto
  const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM orcamentos WHERE criado_em > datetime('now','-1 minute')").first();
  if (n >= 5) return resposta(429, 'Muitos pedidos. Tente em instantes');

  const arq = d.get('arquivo');
  const temArquivo = arq && typeof arq !== 'string' && arq.size > 0;
  if (temArquivo && arq.size > 1_000_000) return resposta(413, 'Arquivo acima de 1 MB');

  await env.DB.prepare('INSERT INTO orcamentos (nome,contato,empresa,servico,descricao,valor,prazo,arquivo_nome,arquivo) VALUES (?,?,?,?,?,?,?,?,?)')
    .bind(nome, contato, texto('empresa', 120), texto('servico', 80), descricao, texto('valor', 60), texto('prazo', 60),
      temArquivo ? arq.name.slice(0, 120) : null, temArquivo ? await arq.arrayBuffer() : null)
    .run();
  return resposta(200);
}
