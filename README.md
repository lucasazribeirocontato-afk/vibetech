# VIBE TECH V3 (Cloudflare Pages + D1)
1. Envie esta pasta para um repositório no GitHub (arrastar no painel NÃO publica as Functions).
2. Cloudflare > Workers & Pages > criar projeto Pages ligado ao repositório. Build: `npm run build`. Saída: `dist`.
3. Crie um banco D1 e rode o conteúdo de `schema.sql` no console dele.
4. No projeto Pages, em Settings > Bindings, adicione o D1 com o nome `DB` e publique de novo.

Pedidos: console do D1 > `SELECT id,nome,contato,servico,descricao,status,criado_em FROM orcamentos ORDER BY id DESC;`
Contatos: edite CONTATOS em src/main.jsx.
