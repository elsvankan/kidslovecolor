import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const catalogSource = fs.readFileSync(new URL('../js/data.js', import.meta.url), 'utf8');
const appSource = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');

function openGallery(category, randomValue, style = '') {
  const grid = {innerHTML: '', classList: {toggle() {}}, querySelectorAll: () => []};
  let selectCategory;
  const button = {
    dataset: {cat: category},
    addEventListener: (name, callback) => { selectCategory = callback; },
    classList: {toggle() {}},
    setAttribute() {},
  };
  const nav = {innerHTML: '', querySelectorAll: () => [button]};
  const context = vm.createContext({
    URLSearchParams,
    Math: Object.assign(Object.create(Math), {random: () => randomValue}),
    window: {location: {pathname: '/', search: '?cat=' + category + (style ? '&stijl=' + style : '')}, matchMedia: () => ({matches: false})},
    history: {replaceState() {}},
    document: {
      documentElement: {lang: 'nl'},
      getElementById: id => id === 'coloringGrid' ? grid : id === 'categoryNav' ? nav : null,
      addEventListener() {},
    },
  });
  vm.runInContext(catalogSource + '\n' + appSource, context);
  const run = code => vm.runInContext(code, context);
  const ids = () => Array.from(grid.innerHTML.matchAll(/data-id="(\d+)"/g), match => Number(match[1]));
  run('updateSEO = () => {}; initializeGridViewFromUrl(); renderCategories(); renderGrid();');
  return {ids, run, reselect: () => selectCategory(), useRandom: value => { randomValue = value; }};
}

test('category order changes on entry or reselection and survives filtering', () => {
  const first = openGallery('kawaii', 0);
  const otherVisit = openGallery('kawaii', 0.99);
  const originalOrder = first.ids();
  assert.ok(originalOrder.length > 10);
  assert.notDeepEqual(originalOrder, otherVisit.ids());
  assert.deepEqual(new Set(originalOrder), new Set(otherVisit.ids()));
  assert.equal(new Set(originalOrder).size, originalOrder.length);

  first.run("searchQuery = 'minipop'; renderGrid();");
  const matches = new Set(first.ids());
  assert.ok(matches.size > 0 && matches.size < originalOrder.length);
  assert.deepEqual(first.ids(), originalOrder.filter(id => matches.has(id)));
  first.run("searchQuery = ''; renderGrid();");
  assert.deepEqual(first.ids(), originalOrder);

  first.useRandom(0.99);
  first.reselect();
  assert.deepEqual(first.ids(), otherVisit.ids());
});

test('Nieuw still shows the 24 newest public coloring pages', () => {
  const gallery = openGallery('nieuw', 0);
  const expected = Array.from(gallery.run(
    "COLORINGS.filter(item => !item.hidden && item.category !== 'actualiteiten').map(item => item.id).sort((a, b) => b - a).slice(0, 24)"
  ));
  assert.equal(gallery.ids().length, 24);
  assert.deepEqual(gallery.ids(), expected);
});

test('Homepage previews vary by category without changing the newest grid or destination links', () => {
  const gallery = openGallery('all', 0);
  gallery.run('gridHasExpanded = false; renderGrid();');
  const expected = Array.from(gallery.run('getGridColorings().slice(0, 8).map(item => item.id)'));
  assert.deepEqual(gallery.ids(), expected);

  const previews = () => JSON.parse(gallery.run('JSON.stringify(getHomepageCategoryPreviews(getGridColorings()))'));
  const first = previews();
  gallery.useRandom(0.999);
  const second = previews();
  assert.deepEqual(first.map(c => c.href), second.map(c => c.href));
  assert.ok(first.some(c => c.href === '/prinsessen'));
  assert.ok(first.some(c => c.href.includes('cat=surprise_minipoppen')));
  assert.ok(first.some(c => c.key === 'op-verzoek'));
  assert.notDeepEqual(first.map(c => c.item.id), second.map(c => c.item.id));
  for (const {key, item} of [...first, ...second]) {
    assert.ok(!item.hidden && item.category !== 'actualiteiten');
    assert.ok(item.category === key || item.collections?.includes(key));
  }
  gallery.run('renderGrid()');
  assert.deepEqual(gallery.ids(), expected);
});

test('Category cards prefer unused images but keep a shared image if it is the only choice', () => {
  const gallery = openGallery('all', 0);
  const previewIds = items => JSON.parse(gallery.run(
    `JSON.stringify(getHomepageCategoryPreviews(${JSON.stringify(items)}).map(c => [c.key, c.item.id]))`
  ));
  const shared = {id: 1, img: 'shared.jpg', category: 'dieren', collections: ['oceaan']};
  const other = {id: 2, img: 'other.jpg', category: 'oceaan'};
  assert.deepEqual(previewIds([shared, other]), [['dieren', 1], ['oceaan', 2]]);
  assert.deepEqual(previewIds([shared]), [['dieren', 1], ['oceaan', 1]]);
  assert.deepEqual(previewIds([]), []);
  const animals = [3, 2, 1].map(id => ({id, img: id + '.jpg', category: 'dieren'}));
  gallery.useRandom(0.5);
  assert.deepEqual(previewIds(animals), [['dieren', 2]]);
  gallery.useRandom(0.999);
  assert.deepEqual(previewIds(animals), [['dieren', 1]]);
});

test('Letter pages stay in A–Z order across visits, with the counting page at the end', () => {
  const first = openGallery('letters', 0);
  const nextVisit = openGallery('letters', 0.99);
  const expected = Array.from(first.run("getGridColorings().map(item => item.letter || item.slug)"));
  const publicLetters = Array.from(first.run("COLORINGS.filter(item => item.category === 'letters' && !item.hidden && item.letter).map(item => item.letter)")).sort();
  assert.deepEqual(expected, [...publicLetters, 'numbers-one-to-ten-ocean-counting']);
  assert.ok([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].every(letter => expected.filter(value => value === letter).length >= 3));
  assert.deepEqual(Array.from(first.run("getHomepageCategoryPreviews(getGridColorings()).filter(c => c.key === 'letters').map(c => c.href)")), ['/?cat=letters#main']);
  assert.deepEqual(first.ids(), nextVisit.ids());
  first.reselect();
  assert.deepEqual(first.ids(), nextVisit.ids());
});

test('Letter themes have their own alphabet order and explicit theme links keep working', () => {
  const dolls = openGallery('letters', 0, 'surprise');
  assert.deepEqual(Array.from(dolls.run('getGridColorings().map(item => item.letter)')), [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']);
  const dinosaur = openGallery('letters', 0, 'dino');
  assert.deepEqual(Array.from(dinosaur.run('getGridColorings().map(item => item.letter)')), [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']);
  const unknown = openGallery('letters', 0, 'other');
  assert.deepEqual(unknown.ids(), openGallery('letters', 0).ids());
  assert.deepEqual(openGallery('kawaii', 0, 'dino').ids(), openGallery('kawaii', 0).ids());
});

test('A category includes its primary records and explicitly tagged records once each', () => {
  const gallery = openGallery('stoere_detailwerelden', 0.5);
  const expected = Array.from(gallery.run(`
    COLORINGS.filter(item => !item.hidden && item.category !== 'actualiteiten'
      && (item.category === 'stoere_detailwerelden' || item.collections?.includes('stoere_detailwerelden')))
      .map(item => item.id)
  `));
  assert.deepEqual(new Set(gallery.ids()), new Set(expected));
  assert.equal(gallery.ids().length, expected.length);
  assert.ok(gallery.run("getGridColorings().some(item => item.slug === 'bicycle-repair-workshop')"));
});

test('Requested pages are newest first, available in the original theme, and linked from the request section', () => {
  const view = openGallery('op-verzoek', 0);
  const requested = Array.from(view.run("COLORINGS.filter(item => !item.hidden && item.category !== 'actualiteiten' && item.collections?.includes('op-verzoek')).map(item => item.id).sort((a,b) => b-a)"));
  assert.ok(requested.length > 0);
  assert.deepEqual(view.ids(), requested);
  const firstFort = view.run("COLORINGS.find(item => item.slug === 'met-zn-vieren-een-hut-bouwen').id");
  assert.ok(requested.includes(firstFort));
  assert.ok(openGallery('cozy', 0).ids().includes(firstFort));
  for (const language of ['nl','en','fr','es','zh']) {
    const prefix = language === 'nl' ? '/' : '/' + language + '/';
    const html = fs.readFileSync(new URL('..' + prefix + 'index.html', import.meta.url), 'utf8');
    assert.ok(html.includes('href="' + prefix + '?cat=op-verzoek#main"'));
    assert.ok(view.run("CATEGORIES['op-verzoek']." + language + ".h2"));
  }
});

test('New Year switches at Amsterdam midnight, including the end of the first week', () => {
  const view = openGallery('all', 0);
  for (const [instant, phase] of [
    ['2026-12-26T22:59:59.999Z', 'regular'],
    ['2026-12-26T23:00:00Z', 'eve'],
    ['2026-12-31T22:59:59.500Z', 'eve'],
    ['2026-12-31T23:00:00Z', 'january'],
    ['2027-01-07T22:59:59.999Z', 'january'],
    ['2027-01-07T23:00:00Z', 'regular'],
  ]) {
    assert.equal(view.run(`yearTurn(new Date('${instant}')).phase`), phase, instant);
  }
  assert.equal(view.run("yearTurn(new Date('2026-12-31T22:59:59.500Z')).untilMidnight"), 500);
});

test('New Year features the matching pair and preserves the same public selection', () => {
  const view = openGallery('nieuwjaar', 0);
  const items = view.ids();
  assert.ok(items.includes(1114));
  for (const id of [261, 1115, 1116]) assert.ok(!items.includes(id));
  assert.equal(items.length, new Set(items).size);
  for (const [phase, pair] of [['eve', [1142, 1139]], ['january', [1118, 1135]]]) {
    view.run(`homePhase = '${phase}'; shuffledCategoryItems = null; renderGrid();`);
    assert.deepEqual(view.ids().slice(0, 2), pair);
    assert.deepEqual(new Set(view.ids()), new Set(items));
  }
  assert.ok(openGallery('op-verzoek', 0).ids().includes(1114));
});
