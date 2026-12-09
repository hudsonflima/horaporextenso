import test from 'node:test';
import assert from 'node:assert/strict';
import { getSeoSettings, getWebApplicationSchema, SITE_TITLE, SITE_DESCRIPTION } from '../src/lib/seo.mjs';

test('domínio de produção fornecido pela Vercel', () => {
  assert.deepEqual(getSeoSettings({ VERCEL_PROJECT_PRODUCTION_URL: 'example.com', VERCEL_ENV: 'production' }),
    { siteUrl: 'https://example.com', isIndexable: true });
});
test('SITE_URL tem prioridade e normaliza a barra final', () => {
  assert.deepEqual(getSeoSettings({ SITE_URL: ' https://example.org/ ', VERCEL_PROJECT_PRODUCTION_URL: 'example.com' }),
    { siteUrl: 'https://example.org', isIndexable: true });
});
test('preview usa canonical de produção mas não deve ser indexado', () => {
  assert.deepEqual(getSeoSettings({ VERCEL_PROJECT_PRODUCTION_URL: 'example.com', VERCEL_ENV: 'preview' }),
    { siteUrl: 'https://example.com', isIndexable: false });
});
test('ambiente de desenvolvimento não deve ser indexado', () => {
  assert.equal(getSeoSettings({ SITE_URL: 'https://example.com', VERCEL_ENV: 'development' }).isIndexable, false);
});
test('sem domínio não publica canonical nem autoriza indexação', () => {
  assert.deepEqual(getSeoSettings({}), { siteUrl: null, isIndexable: false });
});
test('URLs inadequadas são rejeitadas, sem substituir silenciosamente override inválido', () => {
  for (const value of ['not-a-url', 'http://example.com', 'https://localhost', 'https://example.com/path', 'https://user:pass@example.com', 'https://example.com/?q=x', 'https://example.com/#fragment', 'https://example.com:8080']) {
    assert.deepEqual(getSeoSettings({ SITE_URL: value, VERCEL_PROJECT_PRODUCTION_URL: 'example.com' }), { siteUrl: null, isIndexable: false }, value);
  }
});
test('schema descreve conversor gratuito sem inventar avaliações', () => {
  const schema = getWebApplicationSchema('https://example.com');
  assert.equal(schema['@type'], 'WebApplication');
  assert.equal(schema.url, 'https://example.com/');
  assert.equal(schema.inLanguage, 'pt-BR');
  assert.equal(schema.offers.price, '0');
  assert.equal(schema.offers.priceCurrency, 'BRL');
  assert.equal('aggregateRating' in schema, false);
  assert.equal('review' in schema, false);
  assert.equal('url' in getWebApplicationSchema(null), false);
});
test('metadados descrevem o serviço em português', () => {
  assert.match(SITE_TITLE, /Horas e Minutos por Extenso/);
  assert.match(SITE_DESCRIPTION, /999 horas/);
  assert.match(SITE_DESCRIPTION, /gratuito/);
});
