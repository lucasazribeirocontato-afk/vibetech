# Auditoria e estado do projeto (24/12/2026)

## Existe hoje
Site React/Vite (um arquivo: src/main.jsx), página do projeto TDT, formulário de orçamento (D1, Turnstile, ntfy), API Nexora com token.
Não existem: login, painel, portal, privacidade, termos, sitemap, robots.txt, Open Graph.

## Achados
| Nível | Achado | Situação |
|---|---|---|
| Alto | Anti-robô ignorado sem TURNSTILE_SECRET | Corrigido |
| Médio | Limite global (5/min) permite que um robô bloqueie clientes | Aberto |
| Médio | Sem política de privacidade, mas coleta dados e arquivos | Aberto |
| Baixo | Hash de IP com sal fixo, reversível por força bruta | Aberto |
| Baixo | Upload validado só pela extensão | Aberto |
| Baixo | Arquivo anexado não é entregue pela API Nexora | Aberto |
| Manutenção | dist/ versionado com arquivos antigos | Aberto |

## Banco
Faça backup antes: `npx wrangler d1 export NOME_DO_BANCO --remote --output=backup.sql`
Depois: `npx wrangler d1 execute NOME_DO_BANCO --remote --file=migrations/0003_fundacao_acesso.sql`
Não use `d1 migrations apply`: as migrações 0001/0002 falham em banco criado pelo schema.sql atual.

## Próximo
Login no servidor pronto (docs/LOGIN.md). Falta a tela de login e o painel.
