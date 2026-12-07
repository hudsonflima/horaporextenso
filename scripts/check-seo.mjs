import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { getSeoSettings, SITE_TITLE, SITE_DESCRIPTION, SOCIAL_IMAGE } from '../src/lib/seo.mjs';

const { siteUrl, isIndexable } = getSeoSettings();
assert.ok(siteUrl && isIndexable, 'Defina SITE_URL com o domínio HTTPS de produção e execute o build antes da verificação.');
const html = readFileSync('out/index.html', 'utf8');
const robots = readFileSync('out/robots.txt', 'utf8');
const sitemap = readFileSync('out/sitemap.xml', 'utf8');
const image = statSync(`out${SOCIAL_IMAGE}`);

function attributes(tag) {
  return Object.fromEntries(Array.from(tag.matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g), ([, key, value]) => [key, value]));
}
const tags = Array.from(html.matchAll(/<(?:meta|link)\b[^>]*>/gi), ([tag]) => attributes(tag));
const meta = (name) => tags.find(tag => tag.name === name || tag.property === name)?.content;
const canonical = tags.find(tag => tag.rel === 'canonical')?.href;
assert.equal(canonical, `${siteUrl}/`, 'Canonical incorreto');
assert.equal(html.match(/<title>([^<]*)<\/title>/i)?.[1], SITE_TITLE, 'Title incorreto');
assert.equal(meta('description'), SITE_DESCRIPTION, 'Description incorreta');
assert.ok(meta('robots')?.includes('index') && !meta('robots')?.includes('noindex'), 'Produção não está indexável pelos metadados');
assert.equal(meta('og:url'), canonical, 'Open Graph URL incorreta');
assert.equal(meta('og:image'), `${siteUrl}${SOCIAL_IMAGE}`, 'Open Graph imagem incorreta');
assert.equal(meta('twitter:card'), 'summary_large_image', 'Twitter Card incorreto');
assert.equal(meta('twitter:image'), `${siteUrl}${SOCIAL_IMAGE}`, 'Twitter imagem incorreta');
assert.match(html, /<html\b[^>]*\blang="pt-BR"/i);
const schemas = Array.from(html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi), ([, json]) => JSON.parse(json));
assert.ok(schemas.some(schema => schema['@type'] === 'WebApplication' && schema.url === canonical && schema.offers?.price === '0'), 'JSON-LD ausente ou incorreto');
assert.ok(robots.includes(`Sitemap: ${siteUrl}/sitemap.xml`), 'Sitemap ausente em robots.txt');
assert.ok(sitemap.includes(`<loc>${canonical}</loc>`), 'Canonical ausente no sitemap.xml');
assert.ok(image.isFile() && image.size > 0, 'Imagem social não encontrada');
console.log('SEO estático: todas as verificações passaram.');
console.log(`Canonical: ${canonical}`);
console.log(`Imagem social: ${Math.round(image.size / 1024)} KiB`);
