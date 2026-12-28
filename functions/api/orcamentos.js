const H = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
import { conteudoConfere } from '../../lib/arquivo.js';

// Mude junto com o texto de src/Privacidade.jsx
const POLITICA_VERSAO = '2026-12-28';
const resposta = (status, erro) => Response.json(erro ? { erro } : { ok: true }, { status, headers: H });
const EXTENSOES = new Set(['pdf', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'txt', 'csv', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx']);

async function hashIp(ip) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('vibetech:' + ip));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

// Destino do clique nos avisos. PAINEL_URL é um segredo (o endereço do painel não fica no código).
// Se faltar, for inválida ou apontar para outro domínio, o aviso abre a página inicial.
function destinoAviso(env, origem) {
  try {
    const u = new URL(env.PAINEL_URL);
    if (u.origin === origem) return u.href;
  } catch {}
  return origem;
}

// Aviso no celular via ntfy (https://ntfy.sh). Só envia se NTFY_TOPIC estiver configurado.
// Vai só nome e serviço; o telefone e a descrição ficam no painel/Nexora.
async function avisarCelular(env, siteUrl, nome, servico) {
  if (!env.NTFY_TOPIC) return;
  try {
    await fetch(env.NTFY_SERVER || 'https://ntfy.sh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic: env.NTFY_TOPIC,
        title: 'Novo orçamento no site',
        message: [nome, servico].filter(Boolean).join(' — '),
        priority: 4,
        tags: ['moneybag'],
        click: siteUrl
      })
    });
  } catch (e) { console.error('ntfy:', e); }
}

// Aviso no WhatsApp via CallMeBot (serviço de terceiros). Só envia se as duas variáveis existirem.
// Não vai nenhum dado do cliente. A URL contém a chave: nunca registrar a URL nem o erro completo.
async function avisarWhatsApp(env, siteUrl) {
  if (!env.CALLMEBOT_APIKEY || !env.WHATSAPP_NUMERO) return;
  try {
    const q = new URLSearchParams({ phone: env.WHATSAPP_NUMERO, text: `Novo orçamento no site. Veja no painel: ${siteUrl}`, apikey: env.CALLMEBOT_APIKEY });
    const r = await fetch('https://api.callmebot.com/whatsapp.php?' + q, { signal: AbortSignal.timeout(10000) });
    if (!r.ok) console.error('whatsapp: HTTP', r.status);
  } catch (e) { console.error('whatsapp: falha', e.name); }
}

export async function onRequestPost({ request, env, waitUntil }) {
  if (request.headers.get('Origin') !== new URL(request.url).origin) return resposta(403, 'Origem não permitida');
  if (Number(request.headers.get('Content-Length')) > 1_200_000) return resposta(413, 'Envio grande demais');
  let d;
  try { d = await request.formData(); } catch { return resposta(400, 'Envio inválido'); }
  if (d.get('site')) return resposta(200); // campo-isca para robôs

  // Verificação anti-robô obrigatória: sem a chave, o envio é bloqueado (nunca ignorado)
  if (!env.TURNSTILE_SECRET) {
    console.error('orcamentos: TURNSTILE_SECRET não configurado');
    return resposta(503, 'Formulário indisponível no momento. Fale conosco pelo WhatsApp');
  }
  {
    const token = String(d.get('cf-turnstile-response') || '');
    if (!token) return resposta(400, 'Confirme a verificação antes de enviar');
    try {
      const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, remoteip: request.headers.get('CF-Connecting-IP') || '' })
      });
      if (!(await r.json()).success) return resposta(400, 'Verificação falhou. Recarregue a página e tente de novo');
    } catch { return resposta(503, 'Não foi possível verificar agora. Tente em instantes'); }
  }

  const texto = (campo, max) => String(d.get(campo) || '').trim().slice(0, max);
  const nome = texto('nome', 80), contato = texto('contato', 120), descricao = texto('descricao', 2000);
  if (!nome || !contato || !descricao) return resposta(400, 'Preencha nome, contato e descrição');
  if (d.get('aceite') !== 'on') return resposta(400, 'Marque o aceite da Política de Privacidade para enviar');

  const arq = d.get('arquivo');
  const temArquivo = arq && typeof arq !== 'string' && arq.size > 0;
  if (temArquivo) {
    if (arq.size > 1_000_000) return resposta(413, 'Arquivo acima de 1 MB');
    if (!EXTENSOES.has(arq.name.split('.').pop().toLowerCase())) return resposta(400, 'Tipo de arquivo não aceito. Envie PDF, imagem ou documento');
    if (!conteudoConfere(arq.name.split('.').pop().toLowerCase(), await arq.arrayBuffer())) return resposta(400, 'O conteúdo do arquivo não corresponde à extensão');
  }

  try {
    const conta = async (sql, ...v) => (await env.DB.prepare(sql).bind(...v).first()).n;
    // Teto geral contra abuso: 30 por minuto e 200 por hora (o limite justo é o por visitante, abaixo)
    if (await conta("SELECT COUNT(*) AS n FROM orcamentos WHERE criado_em > datetime('now','-1 minute')") >= 30 ||
        await conta("SELECT COUNT(*) AS n FROM orcamentos WHERE criado_em > datetime('now','-1 hour')") >= 200)
      return resposta(429, 'Muitos pedidos. Tente em instantes');

    // Limite por visitante: 3 pedidos a cada 10 minutos (guarda só o hash do IP)
    let ip = null;
    const ipReal = request.headers.get('CF-Connecting-IP');
    if (ipReal) {
      try {
        ip = await hashIp(ipReal);
        if (await conta("SELECT COUNT(*) AS n FROM orcamentos WHERE ip_hash = ? AND criado_em > datetime('now','-10 minutes')", ip) >= 3)
          return resposta(429, 'Você já enviou pedidos há pouco. Tente em alguns minutos');
      } catch { ip = null; } // coluna ip_hash ainda não existe: rode a migração 0002
    }

    const v = [nome, contato, texto('empresa', 120), texto('servico', 80), descricao, texto('valor', 60), texto('prazo', 60),
      temArquivo ? arq.name.slice(0, 120) : null, temArquivo ? await arq.arrayBuffer() : null, POLITICA_VERSAO];
    const cols = 'nome,contato,empresa,servico,descricao,valor,prazo,arquivo_nome,arquivo,politica_versao';
    if (ip) await env.DB.prepare(`INSERT INTO orcamentos (${cols},ip_hash) VALUES (?,?,?,?,?,?,?,?,?,?,?)`).bind(...v, ip).run();
    else await env.DB.prepare(`INSERT INTO orcamentos (${cols}) VALUES (?,?,?,?,?,?,?,?,?,?)`).bind(...v).run();
    const destino = destinoAviso(env, new URL(request.url).origin);
    waitUntil(avisarCelular(env, destino, nome, texto('servico', 80)));
    waitUntil(avisarWhatsApp(env, destino));
    return resposta(200);
  } catch (e) {
    console.error('orcamentos:', e);
    return resposta(500, 'Não foi possível salvar agora');
  }
}
