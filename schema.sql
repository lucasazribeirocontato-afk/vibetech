CREATE TABLE IF NOT EXISTS orcamentos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL, contato TEXT NOT NULL, empresa TEXT, servico TEXT,
  descricao TEXT NOT NULL, valor TEXT, prazo TEXT,
  arquivo_nome TEXT, arquivo BLOB,
  synced_at TEXT,
  status TEXT NOT NULL DEFAULT 'novo',
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);
