import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSearch, matchesSearch } from '../src/hooks/useFormUX.js';

test('busca ignora acentos, caixa e espaços externos', () => {
  assert.equal(normalizeSearch('  CLÍNICA São  '), 'clinica sao');
  assert.equal(matchesSearch('clinica', 'Clínica São Lucas'), true);
});
test('busca múltiplos termos em campos diferentes e ordem livre', () => {
  assert.equal(matchesSearch('balsas galpao', 'Galpão Norte', 'Balsas, MA'), true);
  assert.equal(matchesSearch('galpao teresina', 'Galpão Norte', 'Balsas, MA'), false);
});
test('busca vazia mantém todos os resultados; campos ausentes são seguros', () => {
  assert.equal(matchesSearch('', null, undefined), true);
  assert.equal(matchesSearch('obra', null, undefined), false);
});
