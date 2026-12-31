import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { regenerateSitemap, getAllEntries } from '../add-colorings.js';
import { changedPages, publish } from '../scripts/indexnow.mjs';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const sitemap = read('sitemap.xml');
const origin = 'https://www.kidslovecolor.com';

test('all sitemap pages have a unique, matching www canonical and all images use www', () => {
  const found = new Set();
  for (const [, url] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const { pathname } = new URL(url);
    assert.equal(url, origin + pathname);
    assert.ok(pathname === '/' || !pathname.endsWith('/'), url);
    assert.ok(!found.has(url), url);
    found.add(url);
    const html = read(pathname.slice(1) + (pathname === '/' ? '' : '/') + 'index.html');
    assert.equal(html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1], url);
  }
  assert.ok(found.has(origin + '/'));
  assert.doesNotMatch(sitemap, /https:\/\/kidslovecolor\.com\//);
  for (const [, url] of sitemap.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)) {
    assert.equal(new URL(url).origin, origin);
  }
  for (const dir of readdirSync(new URL('kleurplaat/', root), {withFileTypes: true})) {
    if (dir.isDirectory()) assert.ok(found.has(origin + '/kleurplaat/' + dir.name), dir.name);
  }
});

test('resync retains curated pages, dates, images and translations', () => {
  const entries = getAllEntries(read('js/data.js'));
  assert.equal(regenerateSitemap(entries), sitemap);
  const added = regenerateSitemap([...entries, {
    slug: 'test-new-print', img: 'test-new-print.jpg', nlTitle: 'A & B', nlDesc: 'Test',
  }]);
  assert.ok(added.includes('<loc>' + origin + '/kleurplaat/test-new-print</loc>'));
  assert.ok(added.includes('A &amp; B'));
  assert.ok(added.includes('<image:loc>' + origin + '/img/kleurplaten/test-new-print.jpg</image:loc>'));
});

const old = '<url><loc>https://kidslovecolor.com/kleurplaat/bear</loc></url>';
const current = old.replace('https://', 'https://www.');
const addition = '<url><loc>' + origin + '/kleurplaat/fox</loc></url>';
test('IndexNow ignores a host correction and only targets changed public detail pages once', () => {
  assert.deepEqual(changedPages(old, current, ['sitemap.xml']), []);
  const spanish = origin + '/es/dibujo-para-colorear/trineo-de-papa-noel';
  assert.deepEqual(changedPages(current, current + '<url><loc>' + spanish + '</loc></url>', [
    'es/dibujo-para-colorear/trineo-de-papa-noel/index.html', 'es/navidad/index.html',
  ]), [spanish]);
  assert.deepEqual(changedPages(current, current + addition, [
    'kleurplaat/fox/index.html', 'kleurplaat/bear/index.html', 'kleurplaat/unlisted/index.html', 'index.html',
  ]), [origin + '/kleurplaat/fox', origin + '/kleurplaat/bear']);
});

test('IndexNow requires a live proof and never sends offsite or private URLs', async () => {
  const sent = [];
  const post = async (endpoint, opts) => {
    assert.equal(endpoint, 'https://api.indexnow.org/indexnow');
    sent.push(JSON.parse(opts.body));
    return { status: 202 };
  };
  const urls = [origin + '/kleurplaat/fox'];
  await assert.rejects(publish(urls, 'testkey1', async () => false, post), /not live/);
  await assert.rejects(publish(['https://example.org/kleurplaat/x'], 'testkey1', async () => true, post), /Unexpected/);
  await assert.rejects(publish([origin + '/contact'], 'testkey1', async () => true, post), /Unexpected/);
  assert.equal(sent.length, 0);
  await publish(urls, 'testkey1', async () => true, post);
  assert.equal(sent.length, 1);
  assert.deepEqual(sent[0].urlList, urls);
});
