CREATE TABLE IF NOT EXISTS orcamentos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL, contato TEXT NOT NULL, empresa TEXT, servico TEXT,
  descricao TEXT NOT NULL, valor TEXT, prazo TEXT,
  arquivo_nome TEXT, arquivo BLOB,
  synced_at TEXT,
  ip_hash TEXT,
  politica_versao TEXT,
  status TEXT NOT NULL DEFAULT 'novo',
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_orcamentos_ip_hash ON orcamentos(ip_hash, criado_em);
