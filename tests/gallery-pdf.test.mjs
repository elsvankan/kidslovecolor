import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const source = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');

for (const image of [
  {width: 1200, height: 1600, orientation: 'portrait', pageWidth: 210, pageHeight: 297},
  {width: 1200, height: 900, orientation: 'landscape', pageWidth: 297, pageHeight: 210},
]) {
  test(`gallery PDF preserves non-A4 artwork with printer margins: ${image.orientation}`, async () => {
    let placement, options, filename;
    const button = {};
    const events = [];
    class Pdf {
      constructor(value) { options = value; }
      addImage(...values) { placement = values; }
      save(value) { filename = value; }
    }
    class Reader {
      readAsDataURL() { this.result = 'data:image/jpeg;base64,test'; this.onload(); }
    }
    class Probe {
      set src(value) { this.naturalWidth = image.width; this.naturalHeight = image.height; this.onload(); }
    }
    const context = {
      console, FileReader: Reader, Image: Probe,
      fetch: async () => ({ok: true, blob: async () => ({})}),
      window: {
        location: {origin: 'https://www.kidslovecolor.com'},
        jspdf: {jsPDF: Pdf},
        gtag: (...values) => events.push(values),
      },
      document: {
        documentElement: {lang: 'nl'},
        addEventListener() {},
        getElementById: () => button,
      },
    };
    vm.runInNewContext(source, context);
    await context.downloadPdf({slug: 'existing-art', img: '../img/existing-art.jpg', category: 'dieren', difficulty: 'easy', nl: {title: 'Existing art'}}, 'modal');
    assert.equal(options.orientation, image.orientation);
    assert.equal(options.format, 'a4');
    const [, , left, top, width, height] = placement;
    assert.ok(left >= 8 - 1e-8 && top >= 8 - 1e-8);
    assert.ok(left + width <= image.pageWidth - 8 + 1e-8);
    assert.ok(top + height <= image.pageHeight - 8 + 1e-8);
    assert.ok(Math.abs(width / height - image.width / image.height) < 1e-8);
    assert.ok(Math.abs(left - (image.pageWidth - left - width)) < 1e-8);
    assert.ok(Math.abs(top - (image.pageHeight - top - height)) < 1e-8);
    assert.equal(filename, 'existing-art.pdf');
    assert.equal(button.disabled, false);
    assert.equal(events.length, 1);
    assert.equal(events[0][1], 'coloring_download');
    assert.equal(events[0][2].download_format, 'pdf');
    assert.equal(events[0][2].interaction_source, 'modal');
  });
}
