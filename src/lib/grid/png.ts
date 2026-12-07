import { renderSceneToSvgDocument } from './svg';
import { triggerBlobDownload } from './pdf';
import type { GridScene } from './types';

export async function exportSceneToPng(scene: GridScene, filename: string, dpi = 200): Promise<void> {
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

    triggerBlobDownload(pngBlob, filename);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
