import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import api from '../api/send-message.mjs';

const origin = 'https://www.example.org';
const endpoint = origin + '/api/send-message';
const demo = '00000000-0000-4000-8000-000000000001';
const idea = { type: 'coloring-request', idea: 'Otter', age: '3–5', difficulty: 'Makkelijk' };
const contact = { type: 'contact', name: 'Test', email: 'test@example.org', subject: 'Vraag', message: 'Test' };
function post(body, from = origin) {
  return api.fetch(new Request(endpoint, {method: 'POST', headers: {origin: from}, body: JSON.stringify(body)}));
}
function prepare(payload) {
  return post({action: 'prepare', payload});
}

test('availability never exposes a value and only a public submission UUID is accepted', async () => {
  for (const value of ['', 'not-a-form-id', demo + ' trailing data', ' ' + demo + '\n']) {
    process.env.WEB3FORMS_ACCESS_KEY = value;
    const valid = value.trim() === demo;
    const check = await api.fetch(new Request(endpoint));
    assert.deepEqual(await check.json(), {available: valid});
    const result = await prepare(idea);
    assert.equal(result.headers.get('Cache-Control'), 'no-store');
    assert.equal(result.status, valid ? 200 : 503);
    if (!valid && value) assert.ok(!(await result.text()).includes(value));
  }
});

test('rejects foreign sites, old clients, honeypots and invalid requests', async () => {
  process.env.WEB3FORMS_ACCESS_KEY = demo;
  assert.equal((await post({action: 'prepare', payload: idea}, 'https://other.example.com')).status, 403);
  assert.equal((await post(idea)).status, 409);
  for (const payload of [
    null, {}, {...idea, website: 'bot'}, {...idea, idea: '   '}, {...idea, idea: 'x'.repeat(181)},
    {...idea, details: 'x'.repeat(2001)}, {...idea, notify: true}, {...idea, notify: true, email: 'bad'},
    {...contact, email: 'bad'}, {...contact, message: ''},
  ]) {
    const response = await prepare(payload);
    assert.equal(response.status, 400);
    assert.equal((await response.json()).form, undefined);
  }
});

test('only allowlisted fields are prepared, with email only for opt-in or contact', async (t) => {
  process.env.WEB3FORMS_ACCESS_KEY = demo;
  const outbound = t.mock.method(globalThis, 'fetch', () => { throw Error('server must not send'); });
  const result = await (await prepare({...idea, email: contact.email, redirect: 'x', cc: 'x', access_key: 'x'})).json();
  assert.equal(result.ok, undefined);
  assert.equal(result.form.email, undefined);
  assert.equal(result.form.redirect, undefined);
  assert.equal(result.form.cc, undefined);
  assert.equal(result.form.access_key, demo);
  assert.equal(result.form.Idee, idea.idea);
  const opted = await (await prepare({...idea, notify: true, email: contact.email})).json();
  assert.equal(opted.form.email, contact.email);
  const {form} = await (await prepare({...contact, subject: 'A\r\nB'})).json();
  assert.equal(form.subject, 'Contact via KidsLoveColor: A B');
  assert.equal(form.email, contact.email);
  assert.equal(outbound.mock.callCount(), 0);
});

const script = readFileSync(new URL('../js/contact-form.js', import.meta.url), 'utf8');
function client(receipt) {
  const button = {};
  const status = {};
  const events = [];
  const fields = {namedItem(key) { return this[key]; }, notify: {checked: false, addEventListener() {}}};
  for (const [key, value] of Object.entries({...idea, details: '', website: '', email: contact.email})) fields[key] = {value};
  const form = {
    dataset: {lang: 'nl'}, elements: fields, hasAttribute: () => true,
    querySelectorAll: () => [], querySelector: (key) => key.includes('submit') ? button : status,
    addEventListener(key, fn) { this[key] = fn; }, reportValidity: () => true,
    reset() { fields.idea.value = ''; },
  };
  const sent = [];
  vm.runInNewContext(script, {
    document: {querySelectorAll: () => [form]}, location: new URL(origin + '/?secret=value'),
    window: {gtag(...args) { events.push(args); throw Error('analytics blocked'); }},
    AbortController, setTimeout: (callback, ms) => ms === 10000 ? callback() : setTimeout(callback, ms), clearTimeout, FormData,
    fetch: async (url, opts) => {
      sent.push(url);
      if (url === '/api/send-message') return post(JSON.parse(opts.body));
      assert.equal(url, 'https://api.web3forms.com/submit');
      assert.equal(opts.credentials, 'omit');
      assert.equal(opts.body.has('email'), false);
      assert.equal(opts.body.get('Bronpagina'), origin + '/#kleurplaat-aanvragen');
      return receipt();
    },
  });
  return {status, sent, events, fields, button, submit: () => form.submit({preventDefault() {}})};
}

test('double submit sends once and analytics failure cannot undo confirmed success', async () => {
  process.env.WEB3FORMS_ACCESS_KEY = demo;
  const page = client(() => Response.json({success: true}));
  await Promise.all([page.submit(), page.submit()]);
  assert.equal(page.sent.length, 2);
  assert.equal(page.events.length, 1);
  assert.match(page.status.textContent, /Dank je/);
  assert.equal(page.fields.idea.value, '');
  assert.equal(page.button.disabled, false);
});

test('rejection and uncertain delivery keep the input without retries or analytics', async () => {
  process.env.WEB3FORMS_ACCESS_KEY = demo;
  for (const receipt of [
    () => Response.json({success: false}), () => new Response('', {status: 403}),
    () => new Response('<html>'), () => {throw Error('offline');},
  ]) {
    const page = client(receipt);
    await page.submit();
    assert.equal(page.sent.length, 2);
    assert.equal(page.events.length, 0);
    assert.doesNotMatch(page.status.textContent, /Dank je/);
    assert.equal(page.fields.idea.value, idea.idea);
    assert.equal(page.button.disabled, false);
  }
});
