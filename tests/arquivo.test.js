import test from 'node:test';
import assert from 'node:assert/strict';
import { conteudoConfere } from '../lib/arquivo.js';
const b = s => new TextEncoder().encode(s);
test('recusa conteúdo que não bate com a extensão', () => {
  assert.ok(conteudoConfere('pdf', b('%PDF-1.7')));
  assert.ok(!conteudoConfere('pdf', b('<html>')));
  assert.ok(!conteudoConfere('png', b('MZ')));
  assert.ok(!conteudoConfere('exe', b('MZ')));
});
