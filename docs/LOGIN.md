# Instalar o login (Windows, plano gratuito)

1. Backup: `npx wrangler d1 export NOME_DO_BANCO --remote --output=backup.sql`
2. Se ainda não rodou a 0003: `npx wrangler d1 execute NOME_DO_BANCO --remote --file=migrations/0003_fundacao_acesso.sql`
3. `npx wrangler d1 execute NOME_DO_BANCO --remote --file=migrations/0004_login_attempts.sql`
4. Publique o Worker de senhas: `cd auth-worker`, `npm install`, `npx wrangler deploy`, `cd ..`
5. No projeto Pages, Settings > Bindings > Durable Object: nome `SENHAS`, classe `Senhas` do Worker `vibetech-senhas`.
6. Crie o segredo: `npx wrangler pages secret put SETUP_TOKEN --project-name NOME_DO_PROJETO`
   (gere com `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
7. Publique o site (git push).
8. Crie o OWNER no PowerShell:

```powershell
$site = "https://vibetech.pages.dev"
$dados = @{ token = Read-Host "SETUP_TOKEN"; nome = Read-Host "Nome"; email = Read-Host "E-mail"; senha = Read-Host "Senha (12+)" } | ConvertTo-Json
Invoke-RestMethod "$site/api/setup" -Method Post -Headers @{ Origin = $site } -ContentType "application/json; charset=utf-8" -Body ([Text.Encoding]::UTF8.GetBytes($dados))
```

9. Apague o segredo: `npx wrangler pages secret delete SETUP_TOKEN --project-name NOME_DO_PROJETO` e publique de novo.

## Rotas
| Rota | Função |
|---|---|
| POST /api/setup | cria o primeiro OWNER |
| POST /api/auth/login | `{email, senha}`, devolve cookie de 8h |
| GET /api/auth/me | usuário da sessão |
| POST /api/auth/logout | encerra a sessão |
