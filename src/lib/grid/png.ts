import { renderSceneToSvgDocument } from './svg';
import { triggerBlobDownload } from './download';
import type { GridScene } from './types';

// Standard IEEE 802.3 CRC-32 table for PNG chunk checksums (ISO/IEC 15948)
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

/**
 * Injects or replaces the PNG `pHYs` chunk so desktop viewers, Office apps, and printers
 * recognize the exact physical DPI (pixels per meter) instead of defaulting to 72/96 DPI.
 */
export function injectPngPhysChunk(pngBytes: Uint8Array, dpi: number): Uint8Array {
  // Verify 8-byte PNG signature
  if (
    pngBytes.length < 33 ||
    pngBytes[0] !== 0x89 ||
    pngBytes[1] !== 0x50 ||
    pngBytes[2] !== 0x4e ||
    pngBytes[3] !== 0x47
  ) {
    return pngBytes;
  }

  const ppm = Math.round(dpi / 0.0254); // pixels per meter (300 DPI => 11811 px/m)
  const chunk = new Uint8Array(21); // 4 len + 4 type + 9 data + 4 crc
  const view = new DataView(chunk.buffer);
  view.setUint32(0, 9, false); // data length = 9 bytes
  chunk[4] = 0x70; // 'p'
  chunk[5] = 0x48; // 'H'
  chunk[6] = 0x59; // 'Y'
  chunk[7] = 0x73; // 's'
  view.setUint32(8, ppm, false);  // X pixels per meter
  view.setUint32(12, ppm, false); // Y pixels per meter
  chunk[16] = 1; // unit specifier: 1 = meter
  view.setUint32(17, crc32(chunk.subarray(4, 17)), false);

  // Locate the end of the IHDR chunk (offset 8 + 4 len + 4 type + ihdrLen + 4 crc)
  const inView = new DataView(pngBytes.buffer, pngBytes.byteOffset, pngBytes.byteLength);
  const ihdrLen = inView.getUint32(8, false);
  const insertAt = 8 + 12 + ihdrLen;

  // Strip any existing pHYs chunk if present while copying chunks cleanly
  const parts: Uint8Array[] = [pngBytes.subarray(0, insertAt), chunk];
  let offset = insertAt;
  while (offset + 12 <= pngBytes.length) {
    const len = inView.getUint32(offset, false);
    const total = 12 + len;
    if (offset + total > pngBytes.length) break;
    const isPhys =
      pngBytes[offset + 4] === 0x70 &&
      pngBytes[offset + 5] === 0x48 &&
      pngBytes[offset + 6] === 0x59 &&
      pngBytes[offset + 7] === 0x73;
    if (!isPhys) {
      parts.push(pngBytes.subarray(offset, offset + total));
    }
    offset += total;
  }

  const totalLen = parts.reduce((sum, p) => sum + p.length, 0);
  const out = new Uint8Array(totalLen);
  let cursor = 0;
  for (const p of parts) {
    out.set(p, cursor);
    cursor += p.length;
  }
  return out;
}

export async function exportSceneToPng(scene: GridScene, filename: string, dpi = 300): Promise<void> {
  const pxPerMm = dpi / 25.4;
  const width = Math.round(scene.widthMm * pxPerMm);
  const height = Math.round(scene.heightMm * pxPerMm);

  const svgText = renderSceneToSvgDocument(scene, width, height);
  const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to render SVG image for PNG export'));
      image.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode PNG'));
      }, 'image/png');
    });

    const rawBytes = new Uint8Array(await pngBlob.arrayBuffer());
    const withDpi = injectPngPhysChunk(rawBytes, dpi);
    const outBuffer = new ArrayBuffer(withDpi.byteLength);
    new Uint8Array(outBuffer).set(withDpi);
    triggerBlobDownload(new Blob([outBuffer], { type: 'image/png' }), filename);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
