import { deflateSync } from 'node:zlib';
import { mkdir, writeFile } from 'node:fs/promises';

// PNG uses only built-in Node APIs; no image tooling is needed for reproducible builds.
function chunk(type, data) {
  const payload = Buffer.concat([Buffer.from(type), data]);
  let crc = 0xffffffff;
  for (const byte of payload) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
  return Buffer.concat([length, payload, checksum]);
}
export async function icons() {
  await mkdir('dist/icons/formaview', { recursive: true });
  for (const size of [16, 19, 38, 48, 128]) {
    const rows = Buffer.alloc(size * (size * 4 + 1));
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      const ink = (u >= .25 && u < .4 && v >= .2 && v < .8) || (u >= .4 && u < .77 && v >= .2 && v < .34) || (u >= .4 && u < .67 && v >= .45 && v < .59);
      const offset = y * (size * 4 + 1) + 1 + x * 4;
      rows.set(ink ? [255, 255, 255, 255] : [38, 91, 181, 255], offset);
    }
    const header = Buffer.alloc(13);
    header.writeUInt32BE(size, 0); header.writeUInt32BE(size, 4);
    header[8] = 8; header[9] = 6;
    await writeFile(`dist/icons/formaview/${size}.png`, Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR', header), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]));
  }
}
