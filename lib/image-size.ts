import fs from 'fs';
import path from 'path';

/**
 * Reads the pixel size of a PNG or JPEG in /public from its header, so article
 * images can reserve their space before they load. Returns null if unknown.
 */
export function publicImageSize(src: string): { width: number; height: number } | null {
  if (!src.startsWith('/')) return null;
  let buf: Buffer;
  try {
    buf = fs.readFileSync(path.join(process.cwd(), 'public', src));
  } catch {
    return null;
  }

  if (buf.length > 24 && buf.toString('ascii', 1, 4) === 'PNG') {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }

  if (buf.length > 4 && buf.readUInt16BE(0) === 0xffd8) {
    let i = 2;
    while (i + 9 < buf.length && buf[i] === 0xff) {
      const marker = buf[i + 1];
      const isFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
      if (isFrame) return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  return null;
}
