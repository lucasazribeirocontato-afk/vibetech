CREATE TABLE IF NOT EXISTS contracts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero TEXT NOT NULL UNIQUE, cliente TEXT NOT NULL, dados TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'preparando',
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);
