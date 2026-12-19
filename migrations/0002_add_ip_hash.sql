-- Execute uma vez em bancos D1 que já possuem a tabela orcamentos.
ALTER TABLE orcamentos ADD COLUMN ip_hash TEXT;
CREATE INDEX IF NOT EXISTS idx_orcamentos_ip_hash ON orcamentos(ip_hash, criado_em);
