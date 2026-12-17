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
