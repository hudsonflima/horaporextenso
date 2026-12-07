import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { getTheme, toggleTheme, themeBootstrap, THEME_KEY } from '../src/lib/theme.mjs';

function fixture(initial = 'dark', saved) {
  const attrs = new Map([['data-theme', initial]]);
  const values = new Map(saved === undefined ? [] : [[THEME_KEY, saved]]);
  const root = { getAttribute: name => attrs.get(name) ?? null, setAttribute: (name, value) => attrs.set(name, value) };
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  return { root, storage };
}
function boot(root, storage) {
  runInNewContext(themeBootstrap, { document: { documentElement: root }, localStorage: storage });
}

test('tema âmbar é padrão sem preferência', () => {
  const { root, storage } = fixture(); boot(root, storage);
  assert.equal(getTheme(root), 'dark');
});
test('alterna dark → light e grava preferência', () => {
  const { root, storage } = fixture();
  assert.equal(toggleTheme(root, storage), 'light');
  assert.equal(root.getAttribute('data-theme'), 'light');
  assert.equal(storage.getItem(THEME_KEY), 'light');
});
test('alterna light → dark e grava preferência', () => {
  const { root, storage } = fixture('light', 'light');
  assert.equal(toggleTheme(root, storage), 'dark');
  assert.equal(storage.getItem(THEME_KEY), 'dark');
});
test('restaura light na inicialização antes da renderização', () => {
  const { root, storage } = fixture('dark', 'light'); boot(root, storage);
  assert.equal(getTheme(root), 'light');
});
test('restaura dark na inicialização', () => {
  const { root, storage } = fixture('light', 'dark'); boot(root, storage);
  assert.equal(getTheme(root), 'dark');
});
test('ignora preferência inválida', () => {
  const { root, storage } = fixture('dark', '<script>'); boot(root, storage);
  assert.equal(root.getAttribute('data-theme'), 'dark');
});
test('funciona mesmo se localStorage lançar erro', () => {
  const { root } = fixture();
  const storage = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.doesNotThrow(() => boot(root, storage));
  assert.equal(toggleTheme(root, storage), 'light');
  assert.equal(toggleTheme(root, undefined), 'dark');
});
test('valor ausente ou desconhecido no DOM é tratado como dark', () => {
  for (const value of [null, 'invalid']) {
    const { root, storage } = fixture(value);
    assert.equal(getTheme(root), 'dark');
    assert.equal(toggleTheme(root, storage), 'light');
  }
});
