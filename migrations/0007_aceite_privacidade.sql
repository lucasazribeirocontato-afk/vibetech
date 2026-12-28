-- Execute uma vez, ANTES de publicar o código. Só adiciona uma coluna; não altera dados existentes.
ALTER TABLE orcamentos ADD COLUMN politica_versao TEXT;
