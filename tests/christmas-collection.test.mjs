import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { THEMES, renderTheme } = require('../scripts/generate-theme-pages.cjs');
const { coloringDetailPath } = require('../lib/theme-pages.cjs');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(new URL('../js/data.js', import.meta.url), 'utf8') + '\nthis.items=COLORINGS;this.categories=CATEGORIES;', context);
const items = context.items;
const theme = THEMES.kerst;
const members = items.filter(item => item.collections?.includes('kerst'));

test('Christmas is a complete cross-category collection without unrelated holidays or adventures', () => {
  assert.ok(members.length >= 40);
  assert.ok(members.some(item => item.slug === 'wintervogels-rond-de-kerstboom' && item.category === 'dieren'));
  assert.ok(members.some(item => item.slug === 'de-kersttrui-aan-de-lijn'));
  assert.ok(members.some(item => item.category === 'surprise_minipoppen'));
  assert.ok(members.some(item => item.slug === 'cozy-gingerbread-house-in-snow'));
  assert.ok(!members.some(item => /halloween|sinterklaas|easter|treehouse|adventure/.test(item.slug)));
  for (const item of members) {
    assert.ok(fs.existsSync(new URL('../kleurplaat/' + item.slug + '/index.html', import.meta.url)));
    assert.notEqual(item.category, 'kerst');
  }
});

test('Every language offers all Christmas pages, stable routes and working homepage entry links', () => {
  for (const [language, route] of Object.entries(theme.paths)) {
    assert.equal(context.categories.kerst.landingPaths[language], route);
    const html = renderTheme('kerst', theme, language, items);
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    const list = schema['@graph'].find(item => item['@type'] === 'ItemList');
    assert.equal(list.numberOfItems, members.length);
    const routes = list.itemListElement.map(item => new URL(item.url).pathname);
    const cards = [...html.matchAll(/class="theme-picture" href="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(cards, routes);
    const byRoute = new Map(members.map(item => [coloringDetailPath(item.slug, language), item]));
    assert.equal(byRoute.size, members.length);
    assert.deepEqual(new Set(routes), new Set(byRoute.keys()));
    const ordered = routes.map(route => byRoute.get(route));
    assert.deepEqual(ordered.slice(0, 6).map(item => item.difficulty), ['easy', 'medium', 'hard', 'easy', 'medium', 'hard']);
    for (const level of theme.difficultyOrder) {
      const ids = ordered.filter(item => item.difficulty === level).map(item => item.id);
      assert.deepEqual(ids, [...ids].sort((a, b) => b - a));
    }
    assert.ok(html.includes('class="christmas-theme"'));
    assert.ok(!html.includes('class="theme-guides"'));
    const homepage = fs.readFileSync(new URL('../' + (language === 'nl' ? '' : language + '/') + 'index.html', import.meta.url), 'utf8');
    assert.ok(homepage.includes('id="homeChristmas"'));
    assert.ok(homepage.includes(`href="${route}"`));
    assert.ok(fs.readFileSync(new URL('../sitemap.xml', import.meta.url), 'utf8').includes(`<loc>https://www.kidslovecolor.com${route}</loc>`));
  }
});

test('New tagged pages automatically join the collection, while hidden and news records stay out', () => {
  const fixture = { ...members[0], id: 99999, slug: 'future-christmas-scene' };
  const html = renderTheme('kerst', theme, 'nl', [...items, fixture, { ...fixture, hidden: true, slug: 'hidden-christmas' }, { ...fixture, category: 'actualiteiten', slug: 'news-christmas' }]);
  const list = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'].find(item => item['@type'] === 'ItemList');
  assert.equal(list.numberOfItems, members.length + 1);
  assert.equal(list.itemListElement[0].url, 'https://www.kidslovecolor.com/kleurplaat/future-christmas-scene');
  assert.ok(!html.includes('/kleurplaat/hidden-christmas'));
  assert.ok(!html.includes('/kleurplaat/news-christmas'));
});
