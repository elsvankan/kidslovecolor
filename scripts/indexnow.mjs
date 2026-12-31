import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const origin = 'https://www.kidslovecolor.com';
const detail = /^\/(?:(?:[a-z]{2}\/)?(?:kleurplaat|coloring-page)|es\/dibujo-para-colorear)\/[a-z0-9_-]+$/i;
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });

function paths(xml) {
  const found = new Set();
  for (const [, value] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(value);
    // A one-time hostname cleanup is not a content update.
    if (['www.kidslovecolor.com', 'kidslovecolor.com'].includes(url.hostname) &&
        detail.test(url.pathname)) found.add(url.pathname);
  }
  if (!found.size) throw new Error('Empty coloring sitemap');
  return found;
}

export function changedPages(previous, current, files) {
  const before = paths(previous);
  const after = paths(current);
  const changed = new Set([...after].filter(route => !before.has(route)));
  for (const file of files) {
    if (!file.endsWith('/index.html')) continue;
    const route = '/' + file.slice(0, -'/index.html'.length);
    if (after.has(route)) changed.add(route);
  }
  return [...changed].map(route => origin + route);
}

async function matchesProduction(url, expected) {
  try {
    const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(10000) });
    return response.status === 200 && (await response.text()).trim() === expected.trim();
  } catch {
    return false;
  }
}

export async function publish(urls, key, check = matchesProduction, post = fetch) {
  const keyLocation = origin + '/' + key + '.txt';
  if (!await check(keyLocation, key)) throw new Error('IndexNow verification file not live');
  for (let i = 0; i < urls.length; i += 100) {
    const urlList = urls.slice(i, i + 100);
    if (!urlList.every(url => url.startsWith(origin + '/') && detail.test(url.slice(origin.length)))) {
      throw new Error('Unexpected coloring URL');
    }
    const response = await post('https://api.indexnow.org/indexnow', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(20000),
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(origin).host, key, keyLocation, urlList }),
    });
    if (![200, 202].includes(response.status)) throw new Error('IndexNow HTTP ' + response.status);
    console.log(urlList.length, response.status === 202 ? 'pending key validation' : 'received by IndexNow');
  }
}

async function main() {
  const previous = process.env.PREVIOUS_COMMIT;
  if (!/^[a-f0-9]{40}$/.test(previous) || /^0+$/.test(previous)) throw new Error('Missing push base');
  const files = git('diff', '--name-only', '--no-renames', previous, 'HEAD').split('\n');
  const sitemap = readFileSync('sitemap.xml', 'utf8');
  const urls = changedPages(git('show', previous + ':sitemap.xml'), sitemap, files);
  const proofs = readdirSync('.').filter(file => /^[a-zA-Z0-9-]{8,128}\.txt$/.test(file)
    && readFileSync(file, 'utf8').trim() === file.slice(0, -4));
  if (proofs.length !== 1) throw new Error('Expected one IndexNow proof');
  const key = proofs[0].slice(0, -4);
  const pending = new Map(urls.map(url => [url, readFileSync('.' + new URL(url).pathname + '/index.html', 'utf8')]));
  // GitHub receives the push before Vercel has published the static output.
  // Only release the batch once every page matches this commit on the live host.
  for (let attempt = 0; attempt < 30; attempt++) {
    if (attempt) await delay(15000);
    if (!await matchesProduction(origin + '/' + proofs[0], key)) continue;
    if (!urls.length) return console.log('Production proof verified. No changed coloring pages.');
    for (const [url, html] of pending) {
      if (await matchesProduction(url, html)) pending.delete(url);
      else break;
    }
    if (!pending.size) return publish(urls, key);
  }
  throw new Error('Production proof or pages not ready. Nothing submitted.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
