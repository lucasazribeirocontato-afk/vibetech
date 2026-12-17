-- Execute uma vez em bancos D1 que já possuem a tabela orcamentos.
ALTER TABLE orcamentos ADD COLUMN synced_at TEXT;
CREATE INDEX IF NOT EXISTS idx_orcamentos_synced_at ON orcamentos(synced_at);
