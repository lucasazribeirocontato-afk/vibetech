# VIBE TECH (Cloudflare Pages + D1)

Site institucional, formulário de orçamento e painel administrativo.

## O que existe hoje

- Site e formulário de orçamento com aceite da Política de Privacidade e Turnstile (CPF/CNPJ e endereço só no contrato).
- Painel com login: orçamentos (busca, filtro e status), clientes (manual ou a partir de um pedido), contratos (criar, salvar, listar e status), calculadora, manual e troca de senha.
- Os dados dos contratos ficam no banco. **O PDF assinado não fica no sistema.**
- Integração com o Nexora Desktop.

**Ainda não existe:** propostas salvas, portal do cliente, financeiro, envio do PDF assinado, download de anexos, recuperação de senha, segundo fator e exclusão de dados pelo painel.

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `src/` | site e painel (React) |
| `functions/api/` | API (Pages Functions) |
| `auth-worker/` | Worker de senhas (bcrypt em Durable Object) |
| `lib/` | sessão e permissões |
| `migrations/` | alterações do banco |
| `tests/` | testes (`npm test`) |

## Instalação nova

1. Envie o projeto a um repositório no GitHub e crie um projeto Pages conectado a ele (build `npm run build`, saída `dist`).
2. Crie um banco D1 e rode, nesta ordem, com `npx wrangler d1 execute NOME_DO_BANCO --remote --file=ARQUIVO`: `schema.sql`, `migrations/0003_fundacao_acesso.sql`, `migrations/0004_login_attempts.sql` , `migrations/0005_dados_contrato.sql`, `migrations/0006_contratos.sql` e `migrations/0007_aceite_privacidade.sql` (a 0007 só em banco antigo; o `schema.sql` atual já tem a coluna).
3. Ligue o banco ao Pages com o binding `DB`.
4. Instale o login seguindo `docs/LOGIN.md`.
5. Configure o Turnstile (abaixo) e publique.

As migrações 0001 e 0002 são só para bancos antigos, pois o `schema.sql` atual já inclui essas colunas.

## Atualização de um banco existente

Faça backup antes, **fora da pasta do repositório**:

```powershell
npx wrangler d1 export NOME_DO_BANCO --remote --output="$HOME\Downloads\backup.sql"
```

Rode apenas as migrações que ainda faltam. A 0005 só pode ser executada uma vez, **antes** de publicar o código que a usa. Não use `d1 migrations apply`.

A 0007 também só roda uma vez e **antes** de publicar: sem ela o formulário para de gravar. Ver `docs/LGPD.md`.

## Painel

O endereço não é escrito no repositório: `src/main.jsx` guarda só o hash SHA-256 do caminho. Anote o seu em local seguro. Para trocar, escolha um caminho longo, calcule o hash e substitua o valor em `src/main.jsx`:

```powershell
node -e "console.log(require('crypto').createHash('sha256').update('/meu-caminho-novo').digest('hex'))"
```

Esconder o endereço não substitui o login.

## Segurança

Senhas com bcrypt, sessão de 8h em cookie HttpOnly/Secure/SameSite, permissões conferidas no servidor, limite de tentativas e auditoria. Nunca envie ao Git `.env`, `.dev.vars` ou backups do banco.

## Integração com o Nexora Desktop

O formulário atual continua usando `POST /api/orcamentos`. As funções adicionais deste projeto expõem as rotas protegidas que o Nexora consulta:

```text
GET  /api/nexora/quotes?unsynced=1&limit=100
POST /api/nexora/quotes/ack
```

Para um banco D1 já existente, execute uma vez a migração:

```bash
npx wrangler d1 execute NOME_DO_BANCO --remote --file=migrations/0001_add_nexora_sync.sql
```

Para criar um token seguro:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Salve o valor como secret do projeto Pages, sem colocá-lo no código:

```bash
npx wrangler pages secret put NEXORA_API_TOKEN --project-name NOME_DO_PROJETO
```

O binding D1 precisa estar configurado com o nome `DB`, e o secret precisa se chamar exatamente `NEXORA_API_TOKEN`.

No Nexora Desktop, configure:

```text
Endereço do site: https://vibetech.pages.dev
Token: o mesmo valor salvo em NEXORA_API_TOKEN
```

O fluxo será:

```text
Formulário do site → D1 → Nexora importa → Nexora confirma → synced_at é preenchido
```

Para conferir os pedidos no banco:

```sql
SELECT id,nome,contato,servico,descricao,status,criado_em,synced_at
FROM orcamentos ORDER BY id DESC;
```

## Outros dados

- Contatos: edite `CONTATOS` em `src/main.jsx`.
- O endpoint exige token Bearer e não expõe orçamentos sem autenticação.
- A tabela `orcamentos` mantém os arquivos enviados dentro do limite de 1 MB.

## Atualização de segurança (migração 0002)

Para ativar o limite de envios por visitante, execute uma vez:

```bash
npx wrangler d1 execute NOME_DO_BANCO --remote --file=migrations/0002_add_ip_hash.sql
```

Sem a migração o formulário continua funcionando, só com os limites gerais.
O WhatsApp e o e-mail do site ficam em `CONTATOS` e `WA`, no topo de `src/main.jsx`.

## Anti-robô (Cloudflare Turnstile)

1. No painel da Cloudflare, abra Turnstile, crie um widget para `vibetech.pages.dev` e copie a chave do site e a chave secreta.
2. Cole a chave do site em `SITEKEY`, no topo de `src/main.jsx`.
3. Salve a chave secreta no projeto Pages: `npx wrangler pages secret put TURNSTILE_SECRET --project-name NOME_DO_PROJETO`.
4. Publique de novo. Sem a chave secreta o formulário **recusa os envios** (erro 503).

## Avisos de novo orçamento

Variáveis (Cloudflare Pages > Settings > Variables and Secrets, como **Secret**, em Production):

| Nome | Para quê |
|---|---|
| `PAINEL_URL` | endereço completo do painel, aberto ao clicar no aviso (segredo; mesmo domínio do site) |
| `NTFY_TOPIC` | notificação no celular e no PC (app/site ntfy.sh) |
| `WHATSAPP_NUMERO` | seu número com 55 + DDD, só dígitos |
| `CALLMEBOT_APIKEY` | chave enviada pelo bot do CallMeBot (uso pessoal) |

Depois de salvar, faça um novo deploy. E-mails enviados direto ao Gmail: ver `extras/gmail-aviso.gs`.

## Simulador de preços no site

Seção "Preços". As horas ficam em `src/horas.js` e os valores/hora por nível também Pessoa física soma R$ 60 (`TAXA_PF`), exceto na manutenção mensal (a calculadora do painel usa `src/contratoCalc.js`, sem alteração).
