CREATE TABLE IF NOT EXISTS login_attempts (
  chave TEXT NOT NULL, ip TEXT NOT NULL,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_login_attempts_ip ON login_attempts(ip, criado_em);
