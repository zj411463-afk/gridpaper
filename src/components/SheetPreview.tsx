'use client';

import { useMemo } from 'react';
import { renderSceneToSvgInner, type GridScene } from '@/lib/grid';

interface SheetPreviewProps {
  scene: GridScene;
  widthPx: number;
  heightPx: number;
  clipId: string;
  className?: string;
}

export function SheetPreview({ scene, widthPx, heightPx, clipId, className = '' }: SheetPreviewProps) {
  const innerSvg = useMemo(() => renderSceneToSvgInner(scene, clipId), [scene, clipId]);

  return (
    <svg
      viewBox={`0 0 ${scene.widthMm} ${scene.heightMm}`}
      width={widthPx}
      height={heightPx}
      className={`bg-white ${className}`}
      dangerouslySetInnerHTML={{ __html: innerSvg }}
    />
  );
}

export function PrintableSheet({ scene }: { scene: GridScene }) {
  const innerSvg = useMemo(() => renderSceneToSvgInner(scene, 'print-sheet-clip'), [scene]);
  const printPageCss = useMemo(
    () =>
      `@media print {
        @page { size: ${scene.widthMm}mm ${scene.heightMm}mm; margin: 0; }
        html, body {
          width: ${scene.widthMm}mm !important;
          height: ${scene.heightMm}mm !important;
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden !important;
          background: #ffffff !important;
        }
      }`,
    [scene.widthMm, scene.heightMm],
  );

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: printPageCss }} />
      <div className="hidden print:fixed print:inset-0 print:block print:overflow-hidden print:bg-white">
        <svg
          viewBox={`0 0 ${scene.widthMm} ${scene.heightMm}`}
          width={`${scene.widthMm}mm`}
          height={`${scene.heightMm}mm`}
          style={{ width: `${scene.widthMm}mm`, height: `${scene.heightMm}mm`, display: 'block' }}
          dangerouslySetInnerHTML={{ __html: innerSvg }}
        />
      </div>
    </>
  );
}
