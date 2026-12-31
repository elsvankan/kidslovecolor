import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { renderTheme, writeThemePages, THEMES } = require('../scripts/generate-theme-pages.cjs');
const { build } = require('../scripts/build-static.cjs');
const { validateCatalogCategories } = require('../lib/catalog-categories.cjs');
const { coloringDetailPath, englishColoringSlugs, spanishColoringSlugs } = require('../lib/theme-pages.cjs');
const root = new URL('../', import.meta.url);
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(new URL('js/data.js', root), 'utf8') + '\nthis.catalog = {categories: CATEGORIES, colorings: COLORINGS};', context);
const theme = THEMES.dinosaurussen;
const colorings = context.catalog.colorings;
const dinosaurCollection = colorings.filter(item => item.collections?.includes('dinosaurussen') && !item.hidden && item.category !== 'actualiteiten');
const dinosaurs = dinosaurCollection.filter(item => item.letterStyle !== 'dino');
const dinosaurLetters = dinosaurCollection.filter(item => item.letterStyle === 'dino').sort((a, b) => a.letter.localeCompare(b.letter, 'en'));

for (const language of Object.keys(theme.paths)) {
  test(`Dinosaur landing is static, linked and localized in ${language}`, () => {
    const html = renderTheme('dinosaurussen', theme, language, colorings);
    assert.ok(html.includes(`<html lang="${language}">`));
    assert.ok(html.includes(`<link rel="canonical" href="https://www.kidslovecolor.com${theme.paths[language]}"`));
    assert.ok(html.includes(theme.copy[language].heading));
    assert.ok(!html.includes('class="theme-guides"'));
    assert.ok(html.includes('href="#dinoletters"'));
    const alphabet = html.match(/<section id="dinoletters"[^>]*>([\s\S]*?)<\/section>/)[1];
    const links = [...alphabet.matchAll(/class="theme-picture" href="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(links, Array.from(dinosaurLetters, item => coloringDetailPath(item.slug, language)));
    assert.deepEqual(Array.from(dinosaurLetters, item => item.letter), [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']);
    assert.ok(dinosaurLetters.every(item => item.category === 'letters'));
    for (const route of Object.values(theme.paths)) assert.ok(html.includes(`href="https://www.kidslovecolor.com${route}"`));
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    const list = schema['@graph'].find(item => item['@type'] === 'ItemList');
    assert.equal(list.numberOfItems, dinosaurCollection.length);
    assert.equal(list.itemListElement.length, dinosaurCollection.length);
    assert.equal(new Set(list.itemListElement.map(item => item.url)).size, dinosaurCollection.length);
    for (const dinosaur of dinosaurs) {
      assert.ok(html.includes(`href="${coloringDetailPath(dinosaur.slug, language)}"`));
      if (dinosaur.scientificName) {
        assert.ok(html.includes(dinosaur.scientificName));
        assert.ok(html.includes(dinosaur.learningFact[language]));
        assert.ok(html.includes(dinosaur.referenceUrl));
      }
      assert.ok(fs.existsSync(new URL(`kleurplaat/${dinosaur.slug}/index.html`, root)));
      assert.equal(dinosaur.category, 'dieren');
    }
    assert.equal(context.catalog.categories.dinosaurussen.landingPaths[language], theme.paths[language]);
  });
}

test('An imagined dinosaur scene renders without invented species facts or missing-field text', () => {
  const scene = JSON.parse(JSON.stringify(dinosaurs[0]));
  delete scene.scientificName;
  delete scene.learningFact;
  delete scene.referenceUrl;
  scene.slug = 'imagined-dinosaur-scene';
  scene.nl.title = 'Twee dinovrienden';
  const html = renderTheme('dinosaurussen', theme, 'nl', [scene]);
  assert.ok(html.includes('href="/kleurplaat/imagined-dinosaur-scene"'));
  assert.ok(html.includes('<h3>Twee dinovrienden</h3>'));
  assert.ok(!html.includes('class="species-name"'));
  assert.ok(!html.includes('class="theme-fact"'));
  assert.ok(!html.includes('undefined'));
});

test('Landing excludes hidden records and news, and escapes HTML safely', () => {
  const original = dinosaurs[0];
  const fixture = JSON.parse(JSON.stringify(original));
  fixture.nl.title = '<img src=x onerror="bad()">';
  fixture.scientificName = '</script><script>bad()</script>';
  const html = renderTheme('dinosaurussen', theme, 'nl', [fixture, { ...original, slug: 'hidden-record', hidden: true }, { ...original, slug: 'news-record', category: 'actualiteiten' }]);
  assert.ok(html.includes('&lt;img src=x onerror=&quot;bad()&quot;&gt;'));
  assert.ok(!html.includes('<img src=x'));
  assert.ok(!html.includes('</script><script>bad()'));
  assert.ok(!html.includes('/kleurplaat/hidden-record'));
  assert.ok(!html.includes('/kleurplaat/news-record'));
  assert.ok(!html.includes('id="dinoletters"'));
  assert.throws(() => renderTheme('dinosaurussen', theme, 'nl', []), /no published coloring records/);
});

test('Theme navigation uses real landing links and preserves collection matching', () => {
  const app = fs.readFileSync(new URL('js/app.js', root), 'utf8');
  assert.ok(app.includes('href="${cat.landingPaths[currentLang]}"'));
  assert.ok(app.includes("nav.querySelectorAll('button.cat-btn')"));
  assert.ok(app.includes('item.collections.includes(category)'));
  for (const [language, route] of Object.entries(theme.paths)) {
    const index = language === 'nl' ? 'index.html' : language + '/index.html';
    assert.ok(fs.readFileSync(new URL(index, root), 'utf8').includes(`href="${route}"`));
    assert.ok(fs.readFileSync(new URL('sitemap.xml', root), 'utf8').includes(`<loc>https://www.kidslovecolor.com${route}</loc>`));
  }
});

test('Category validation catches missing, unknown and duplicate assignments', () => {
  const categories = context.catalog.categories;
  const valid = { slug: 'letter-t', category: 'letters', letterStyle: 'dino', collections: ['dinosaurussen'] };
  assert.doesNotThrow(() => validateCatalogCategories([valid, { slug: 'ordinary', category: 'dieren' }], categories));
  assert.throws(() => validateCatalogCategories([{ slug: 'missing' }], categories), /missing: unknown primary category/);
  assert.throws(() => validateCatalogCategories([{ ...valid, collections: [] }], categories), /require category letters and collection dinosaurussen/);
  assert.throws(() => validateCatalogCategories([{ ...valid, collections: ['dinosaurussen', 'dinosaurussen', 'onbekend'] }], categories), /duplicate collection tags[\s\S]*invalid collection tag "onbekend"/);
});

test('Dinosaur letters keep their detail-page link to the alphabet', () => {
  const { renderDetail } = require('../generate-kleurplaat-pages.js');
  for (const letter of dinosaurLetters) {
    const html = renderDetail(letter);
    assert.ok(html.includes('class="back-link" href="/?cat=letters&amp;stijl=dino#main"'));
    assert.equal(fs.readFileSync(new URL('kleurplaat/' + letter.slug + '/index.html', root), 'utf8'), html);
  }
});

test('Compact build regenerates all theme pages and never copies coloring assets', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'klc-theme-test-'));
  try {
    fs.mkdirSync(path.join(temporary, 'js'));
    fs.copyFileSync(new URL('js/data.js', root), path.join(temporary, 'js/data.js'));
    fs.mkdirSync(path.join(temporary, 'img/kleurplaten'), { recursive: true });
    fs.writeFileSync(path.join(temporary, 'img/kleurplaten/not-for-deployment.jpg'), 'asset');
    fs.mkdirSync(path.join(temporary, 'kleurinspiratie'));
    fs.writeFileSync(path.join(temporary, 'kleurinspiratie/index.html'), 'retired article');
    assert.equal(writeThemePages(temporary).length, Object.values(THEMES).reduce((count, entry) => count + Object.keys(entry.paths).length, 0));
    const output = build(temporary);
    for (const [language, route] of Object.entries(theme.paths)) {
      const html = fs.readFileSync(path.join(output, route.slice(1), 'index.html'), 'utf8');
      assert.ok(html.includes('CollectionPage'));
      assert.ok(html.includes(`href="${coloringDetailPath(dinosaurs[0].slug, language)}"`));
    }
    assert.ok(!fs.existsSync(path.join(output, 'img/kleurplaten')));
    assert.ok(!fs.existsSync(path.join(output, 'kleurinspiratie')));
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
});

test('The Chinese detail pilot uses three localized routes with reciprocal alternates', () => {
  const { renderDetail } = require('../generate-kleurplaat-pages.js');
  const { chineseColoringSlugs } = require('../lib/theme-pages.cjs');
  const chineseLanding = renderTheme('dinosaurussen', theme, 'zh', colorings);
  const sitemap = fs.readFileSync(new URL('sitemap.xml', root), 'utf8');
  assert.equal(chineseColoringSlugs.size, 3);
  for (const dinosaur of dinosaurs) {
    const dutchPath = '/kleurplaat/' + dinosaur.slug;
    const chinesePath = '/zh' + dutchPath;
    if (!chineseColoringSlugs.has(dinosaur.slug)) {
      assert.ok(chineseLanding.includes('href="' + dutchPath + '"'));
      assert.ok(!chineseLanding.includes(chinesePath));
      continue;
    }
    const dutch = renderDetail(dinosaur);
    const chinese = renderDetail(dinosaur, 'zh');
    for (const [route, html] of [[dutchPath, dutch], [chinesePath, chinese]]) {
      assert.ok(html.includes('<link rel="canonical" href="https://www.kidslovecolor.com' + route + '"/>'));
      assert.ok(html.includes('hreflang="zh-Hans" href="https://www.kidslovecolor.com' + chinesePath + '"'));
      assert.ok(html.includes('hreflang="nl" href="https://www.kidslovecolor.com' + dutchPath + '"'));
      assert.equal(fs.readFileSync(new URL(route.slice(1) + '/index.html', root), 'utf8'), html);
      assert.ok(sitemap.includes('<loc>https://www.kidslovecolor.com' + route + '</loc>'));
    }
    assert.ok(chineseLanding.includes('href="' + chinesePath + '"'));
    assert.ok(chinese.includes('href="' + dutchPath + '" lang="nl"'));
    assert.ok(dutch.includes('href="' + chinesePath + '" lang="zh-Hans"'));
    assert.ok(chinese.includes('<html lang="zh-Hans"'));
    assert.ok(chinese.includes('id="detailPdf" type="button">下载 PDF'));
  }
});

test('Three English dinosaur details keep reciprocal language, catalog and gallery routes', () => {
  const { renderDetail } = require('../generate-kleurplaat-pages.js');
  const englishLanding = renderTheme('dinosaurussen', theme, 'en', colorings);
  const sitemap = fs.readFileSync(new URL('sitemap.xml', root), 'utf8');
  assert.equal(englishColoringSlugs.size, 3);
  for (const dinosaur of dinosaurs) {
    const dutchPath = coloringDetailPath(dinosaur.slug, 'nl');
    const englishPath = coloringDetailPath(dinosaur.slug, 'en');
    if (!englishColoringSlugs.has(dinosaur.slug)) {
      assert.equal(englishPath, dutchPath);
      assert.ok(englishLanding.includes('href="' + dutchPath + '"'));
      continue;
    }
    const chinesePath = coloringDetailPath(dinosaur.slug, 'zh');
    const paths = { nl: dutchPath, en: englishPath, 'zh-Hans': chinesePath, es: coloringDetailPath(dinosaur.slug, 'es') };
    assert.equal(englishPath, '/en/coloring-page/' + dinosaur.slug);
    assert.ok(englishLanding.includes('href="' + englishPath + '"'));
    assert.ok(sitemap.includes('<loc>https://www.kidslovecolor.com' + englishPath + '</loc>'));
    for (const route of Object.values(paths)) {
      const html = fs.readFileSync(new URL(route.slice(1) + '/index.html', root), 'utf8');
      assert.ok(html.includes('<link rel="canonical" href="https://www.kidslovecolor.com' + route + '"/>'));
      for (const [lang, alternate] of Object.entries(paths)) {
        assert.ok(html.includes('hreflang="' + lang + '" href="https://www.kidslovecolor.com' + alternate + '"'));
      }
    }
    const english = renderDetail(dinosaur, 'en');
    assert.equal(fs.readFileSync(new URL(englishPath.slice(1) + '/index.html', root), 'utf8'), english);
    assert.ok(english.includes('<html lang="en"'));
    assert.ok(english.includes('id="detailPrint" type="button">Print coloring page'));
    assert.ok(english.includes('href="/en/dinosaurs"'));
    assert.ok(english.includes('"language":"en"'));
  }
});

test('Spanish dinosaur and Christmas details have localized routes, metadata and download controls', () => {
  const { renderDetail } = require('../generate-kleurplaat-pages.js');
  const base = 'https://www.kidslovecolor.com';
  const sitemap = fs.readFileSync(new URL('sitemap.xml', root), 'utf8');
  const readDetail = route => fs.readFileSync(new URL(route.slice(1) + '/index.html', root), 'utf8');
  const members = colorings.filter(item => !item.hidden && item.category !== 'actualiteiten' &&
    item.collections?.some(key => key === 'dinosaurussen' || key === 'kerst'));
  assert.equal(spanishColoringSlugs.size, 82);
  assert.deepEqual(spanishColoringSlugs, new Set(members.map(item => item.slug)));
  const routes = new Set();
  for (const item of members) {
    const nl = coloringDetailPath(item.slug, 'nl');
    const es = coloringDetailPath(item.slug, 'es');
    assert.match(es, /^\/es\/dibujo-para-colorear\/[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.notEqual(es.split('/').pop(), item.slug);
    assert.ok(!routes.has(es), es);
    routes.add(es);
    const html = readDetail(es);
    assert.equal(html, renderDetail(item, 'es'), es);
    assert.ok(sitemap.includes(`<loc>${base}${es}</loc>`), es);
    for (const [route, page] of [[es, html], [nl, readDetail(nl)]]) {
      assert.ok(page.includes(`rel="canonical" href="${base}${route}"`), route);
      assert.ok(page.includes(`hreflang="es" href="${base}${es}"`), route);
      assert.ok(page.includes(`hreflang="nl" href="${base}${nl}"`), route);
    }
    const back = item.letterStyle === 'dino' ? '/es/dinosaurios#dinoletters'
      : item.collections.includes('kerst') ? '/es/navidad#colorings' : '/es/dinosaurios#colorings';
    const image = item.img.replace(/^\.\.\//, '/');
    const data = JSON.parse(html.match(/id="coloringPageData">(.*?)<\/script>/s)[1]);
    assert.equal(data.language, 'es', es);
    assert.equal(data.image, image, es);
    assert.equal(data.title, item.es.title, es);
    assert.equal(data.alt, item.es.altText, es);
    for (const fragment of [
      '<html lang="es"', `href="${back}"`, `<h1>${item.es.title}</h1>`,
      `name="description" content="${item.es.description}"`,
      `<img src="${image}"`, `alt="${item.es.altText}"`,
      'id="detailPrint" type="button">Imprimir dibujo</button>',
      'id="detailPdf" type="button">Descargar PDF</button>',
      `id="detailDownload" href="${image}"`, '>Descargar JPG</a>',
    ]) assert.ok(html.includes(fragment), `${es}: ${fragment}`);
  }
});
