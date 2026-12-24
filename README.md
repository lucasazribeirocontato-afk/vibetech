# VIBE TECH V3 (Cloudflare Pages + D1)

## Publicação do site

1. Envie esta pasta para um repositório no GitHub; arrastar arquivos no painel não publica as Pages Functions.
2. No Cloudflare, crie um projeto Pages conectado ao repositório.
3. Use `npm run build` como comando de build e `dist` como diretório de saída.
4. Crie um banco D1 e execute o conteúdo de `schema.sql`.
5. Em Settings > Bindings, adicione o banco D1 com o nome da variável `DB`.
6. Publique novamente o projeto.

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
