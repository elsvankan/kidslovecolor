import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

for (const file of ['index.html', 'en/index.html', 'es/index.html', 'fr/index.html', 'zh/index.html', 'sitemap.xml']) {
  test(file + ' does not link to the retired Kleurinspiratie section', () => {
    const text = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    assert.doesNotMatch(text, /\/kleurinspiratie\b/i);
  });
}
