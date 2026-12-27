import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {createColoringPdf, saveColoringPdf} from '../js/a4-pdf.js';

const readArtwork = name => readFileSync(new URL('../img/kleurplaten/' + name, import.meta.url));
const portrait = readArtwork('actualiteiten--medium--zeilrace-van-sydney-naar-hobart.jpg');
const landscape = readArtwork('kawaii--easy--kawaii-bear-having-a-picnic-under-a-tree.jpg');
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.0001, `${a} != ${b}`);

for (const [jpeg, width, height, paperWidth, paperHeight] of [
  [portrait, 1055, 1491, 210, 297], // progressive
  [landscape, 1754, 1240, 297, 210], // baseline
]) {
  test(`A4 ${paperWidth} × ${paperHeight} mm embeds and centres the exact JPEG`, async () => {
    const pdf = createColoringPdf(jpeg);
    assert.equal(pdf.type, 'application/pdf');
    const bytes = Buffer.from(await pdf.arrayBuffer());
    const text = bytes.toString('latin1'); // one character per byte, including the binary stream
    assert.match(text, /^%PDF-1\.4/);
    assert.match(text, /\/Type \/Pages \/Count 1 /);
    const xref = Number(text.match(/startxref\n(\d+)\n%%EOF\n$/)[1]);
    const rows = text.slice(xref).split('\n');
    assert.deepEqual(rows.slice(0, 3), ['xref', '0 6', '0000000000 65535 f ']);
    for (let id = 1; id <= 5; id++) {
      const row = rows[id + 2];
      assert.match(row, /^\d{10} 00000 n $/);
      assert.ok(text.startsWith(`${id} 0 obj\n`, Number(row.slice(0, 10))));
    }

    assert.ok(text.includes(`/Width ${width} /Height ${height} /ColorSpace /DeviceRGB`));
    const start = text.indexOf('stream\n') + 7;
    assert.ok(text.slice(0, start).includes(`/Filter /DCTDecode /Length ${jpeg.length} `));
    assert.deepEqual(bytes.subarray(start, start + jpeg.length), jpeg);
    assert.ok(text.startsWith('\nendstream', start + jpeg.length));

    const [pageW, pageH] = text.match(/\/MediaBox \[0 0 ([\d. ]+)\]/)[1].split(' ').map(Number);
    const [w, b, c, h, x, y] = text.match(/q\n([\d. ]+) cm\n\/Art Do\nQ/)[1].split(' ').map(Number);
    const mm = 72 / 25.4;
    near(pageW / mm, paperWidth);
    near(pageH / mm, paperHeight);
    assert.equal(b, 0);
    assert.equal(c, 0);
    near(w / h, width / height);
    near(2 * x + w, pageW);
    near(2 * y + h, pageH);
    near(Math.min(x, y) / mm, 8);
  });
}

test('invalid images reject instead of producing an unreadable download', () => {
  assert.throws(() => createColoringPdf(Buffer.from('<html>404</html>')), /JPEG/);
  assert.throws(() => createColoringPdf(portrait.subarray(0, -2)), /JPEG/);
  assert.throws(() => createColoringPdf(Buffer.from('ffd8ffe00000ffd9', 'hex')), /JPEG/);
});

test('download uses a local fetch and releases the temporary link and object URL', async t => {
  const link = {click: t.mock.fn(), remove: t.mock.fn()};
  globalThis.location = new URL('https://www.kidslovecolor.com/zh/');
  globalThis.document = {
    baseURI: location.href,
    createElement: tag => { assert.equal(tag, 'a'); return link; },
    body: {appendChild: node => assert.equal(node, link)},
  };
  t.after(() => { delete globalThis.location; delete globalThis.document; });
  const request = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.href, 'https://www.kidslovecolor.com/img/test.jpg');
    assert.equal(options.mode, 'same-origin');
    assert.ok(options.signal instanceof AbortSignal);
    return new Response(portrait);
  });
  const timers = t.mock.method(globalThis, 'setTimeout', () => {});
  const revoke = t.mock.method(URL, 'revokeObjectURL', () => {});
  t.mock.method(URL, 'createObjectURL', blob => {
    assert.equal(blob.type, 'application/pdf');
    return 'blob:local';
  });

  await assert.rejects(saveColoringPdf('https://example.org/test.jpg', 'test.pdf'), /same-origin/);
  assert.equal(request.mock.callCount(), 0);
  await saveColoringPdf('../img/test.jpg', 'test.pdf');
  assert.equal(request.mock.callCount(), 1);
  assert.equal(link.download, 'test.pdf');
  assert.equal(link.href, 'blob:local');
  assert.equal(link.click.mock.callCount(), 1);
  assert.equal(link.remove.mock.callCount(), 1);
  assert.equal(revoke.mock.callCount(), 0);
  timers.mock.calls.at(-1).arguments[0]();
  assert.deepEqual(revoke.mock.calls[0].arguments, ['blob:local']);

  request.mock.mockImplementationOnce(async () => new Response(null, {status: 404}));
  await assert.rejects(saveColoringPdf('/missing.jpg', 'missing.pdf'), /404/);
  request.mock.mockImplementationOnce(async (_, {signal}) => ({
    ok: true,
    arrayBuffer: () => new Promise((_, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason));
      const [expire, delay] = timers.mock.calls.at(-1).arguments;
      assert.ok(delay > 0 && delay <= 30000);
      expire();
    }),
  }));
  await assert.rejects(saveColoringPdf('/slow.jpg', 'slow.pdf'), {name: 'AbortError'});
  assert.equal(link.click.mock.callCount(), 1);
});
