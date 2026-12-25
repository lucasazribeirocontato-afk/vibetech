import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { preco, preencher } from '../src/contratoCalc.js';
test('preço inclui o PF', () => assert.equal(preco(24, 17), 468));
test('preenche tudo e escapa HTML', () => {
  const html = preencher(readFileSync('src/contrato.html', 'utf8'), { cli_nome: '<img onerror=x>' });
  assert.ok(!html.includes('{{') && !html.includes('<img'));
});
