// Read the JPEG frame without decoding or recompressing the artwork.
function jpegFrame(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length < 4 || view.getUint16(0) !== 0xffd8 || view.getUint16(bytes.length - 2) !== 0xffd9) {
    throw new Error('Not a complete JPEG');
  }
  let frame;
  for (let i = 2; i < bytes.length - 4;) {
    if (bytes[i++] !== 0xff) break;
    while (bytes[i] === 0xff) i++;
    const marker = bytes[i++];
    if (i + 2 > bytes.length) break;
    const length = view.getUint16(i);
    if (length < 2 || i + length > bytes.length - 2) break;
    if (marker === 0xda) { // Start of scan
      if (frame && length >= 8 && i + length < bytes.length - 2) return frame;
      break;
    }
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      if (length < 8) break;
      const height = view.getUint16(i + 3);
      const width = view.getUint16(i + 5);
      const channels = bytes[i + 7];
      if (bytes[i + 2] !== 8 || !width || !height || ![1, 3].includes(channels) || length !== 8 + 3 * channels) break;
      frame = {width, height, colorSpace: channels === 1 ? 'DeviceGray' : 'DeviceRGB'};
    }
    i += length;
  }
  throw new Error('Invalid or unsupported JPEG');
}

export function createColoringPdf(jpeg) {
  const {width, height, colorSpace} = jpegFrame(jpeg);
  const mm = 72 / 25.4; // PDF points per millimetre
  const [pageWidth, pageHeight] = width > height ? [297 * mm, 210 * mm] : [210 * mm, 297 * mm];
  const margin = 8 * mm;
  const scale = Math.min((pageWidth - 2 * margin) / width, (pageHeight - 2 * margin) / height);
  const w = width * scale, h = height * scale;
  const matrix = [w, 0, 0, h, (pageWidth - w) / 2, (pageHeight - h) / 2];
  const draw = `q\n${matrix.map(n => n.toFixed(5)).join(' ')} cm\n/Art Do\nQ`;

  // All syntax is ASCII; the image stream and binary header are raw bytes.
  const parts = [], offsets = [];
  let size = 0;
  function write(part) {
    parts.push(part);
    size += part.length;
  }
  function object(id, dictionary, stream) {
    offsets.push(size);
    write(`${id} 0 obj\n<< ${dictionary}`);
    if (stream) {
      write(` /Length ${stream.length} >>\nstream\n`);
      write(stream);
      write('\nendstream');
    } else {
      write(' >>');
    }
    write('\nendobj\n');
  }

  write('%PDF-1.4\n%');
  write(new Uint8Array([0xe2, 0xe3, 0xcf, 0xd3, 10]));
  object(1, '/Type /Catalog /Pages 2 0 R');
  object(2, '/Type /Pages /Count 1 /Kids [3 0 R]');
  object(3, `/Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth.toFixed(5)} ${pageHeight.toFixed(5)}] ` +
    '/Resources << /XObject << /Art 4 0 R >> >> /Contents 5 0 R');
  object(4, `/Type /XObject /Subtype /Image /Width ${width} /Height ${height} ` +
    `/ColorSpace /${colorSpace} /BitsPerComponent 8 /Filter /DCTDecode`, jpeg);
  object(5, '', draw);
  const xref = size;
  const count = offsets.length + 1;
  write(`xref\n0 ${count}\n0000000000 65535 f \n`);
  for (const offset of offsets) write(`${String(offset).padStart(10, '0')} 00000 n \n`);
  write(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, {type: 'application/pdf'});
}

export async function saveColoringPdf(imageUrl, filename) {
  const url = new URL(imageUrl, document.baseURI);
  if (url.origin !== location.origin) throw new Error('Expected a same-origin image');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  let jpeg;
  try {
    const response = await fetch(url, {mode: 'same-origin', signal: controller.signal});
    if (!response.ok) throw new Error(`Image request failed: ${response.status}`);
    jpeg = new Uint8Array(await response.arrayBuffer());
  } finally {
    clearTimeout(timer);
  }

  const link = document.createElement('a');
  link.download = filename;
  const href = URL.createObjectURL(createColoringPdf(jpeg));
  try {
    link.href = href;
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    // Let browsers start reading the download before releasing the Blob.
    setTimeout(() => URL.revokeObjectURL(href), 60000);
  }
}
