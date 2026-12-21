import qrcode from 'qrcode-generator';

export interface QrMatrix {
  size: number;
  modules: boolean[][];
}

/**
 * Generates an exact boolean QR matrix suitable for crisp vector rendering
 * in both inline SVG previews and pdf-lib vector PDFs (zero blurry bitmaps).
 */
export function buildQrMatrix(text: string): QrMatrix {
  const qr = qrcode(0, 'L');
  qr.addData(text);
  qr.make();
  const size = qr.getModuleCount();
  const modules: boolean[][] = [];
  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) {
      row.push(qr.isDark(r, c));
    }
    modules.push(row);
  }
  return { size, modules };
}
