import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { preco, preencher } from '../src/contratoCalc.js';
test('regra atual: horas × 39, sem PF', () => assert.equal(preco(10, 39), 390));
test('contrato antigo mantém o PF', () => assert.equal(preco(24, 17, 60), 468));
test('preenche tudo e escapa HTML', () => {
  const html = preencher(readFileSync('src/contrato.html', 'utf8'), { cli_nome: '<img onerror=x>' });
  assert.ok(!html.includes('{{') && !html.includes('<img'));
});
