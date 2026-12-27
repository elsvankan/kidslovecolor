import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const site = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, site), 'utf8');
const domain = 'https://www.kidslovecolor.com';
const articles = [
  ['taalspel-met-een-kleurplaat', 'princess-dress-with-flowers'],
  ['papier-voor-viltstiften', 'zeilrace-van-sydney-naar-hobart'],
];
const home = read('index.html');
const sitemap = read('sitemap.xml');
const blog = read('kleurinspiratie/index.html');

for (const [slug, sheet] of [['', ''], ...articles]) {
  const path = '/kleurinspiratie' + (slug ? '/' + slug : '');
  test(path + ' is linked, indexable and uses the correct printable', () => {
    const html = read(path.slice(1) + '/index.html');
    assert.ok(home.includes('href="' + path + '"'));
    assert.equal(sitemap.split('<loc>' + domain + path + '</loc>').length, 2);
    assert.ok(html.includes('rel="canonical" href="' + domain + path + '"'));
    assert.doesNotMatch(html, /noindex|Redactieconcept|Voorbeeldblog|Vandaag-op-Aarde-2026/);
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
    assert.equal(data['@type'], slug ? 'BlogPosting' : 'Blog');
    assert.equal(data.url, domain + path);
    if (slug) {
      assert.ok(blog.includes('href="' + path + '"'));
      assert.ok(html.includes('href="/kleurplaat/' + sheet + '"'));
      assert.ok(data.image.endsWith('--' + sheet + '.jpg'));
      assert.ok(existsSync(new URL(data.image.slice(domain.length + 1), site)));
    }
    for (const [, asset] of html.matchAll(/(?:href|src)="\/([^"#?]*)/g)) {
      assert.ok(['', '.html', '/index.html'].some(ext => existsSync(new URL(asset + ext, site))), asset);
    }
  });
}
